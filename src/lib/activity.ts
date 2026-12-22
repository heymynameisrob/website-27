import type {
  ActivityItem,
  ActivityResponse,
  GithubPullRequest,
  GithubPullRequestSearchResponse,
  NowPlayingTrack,
  NowPlayingTracksResponse,
  Track,
} from "./activity.types";

const NOW_PLAYING_API_URL =
  "https://robhough180.app.n8n.cloud/webhook/now-playing/tracks";
const GITHUB_API_URL = "https://api.github.com";
const DEFAULT_GITHUB_USERNAME = "heymynameisrob";
const CACHE_TTL_MS = 60_000;

let cachedActivity: ActivityResponse | null = null;
let cachedAt = 0;
let inFlight: Promise<ActivityResponse> | null = null;

/** Returns cached activity without waiting for the network, refreshing in the background. */
export function getCachedActivity(): ActivityResponse | null {
  if (!cachedActivity) {
    void refreshActivity().catch(() => {});
    return null;
  }

  if (Date.now() - cachedAt >= CACHE_TTL_MS) {
    void refreshActivity().catch(() => {});
  }

  return cachedActivity;
}

/** Collects the latest track and pull request, sorted by recency. */
export async function getActivity(): Promise<ActivityResponse> {
  if (cachedActivity) {
    if (Date.now() - cachedAt >= CACHE_TTL_MS) {
      void refreshActivity().catch(() => {});
    }
    return cachedActivity;
  }

  return refreshActivity();
}

function refreshActivity(): Promise<ActivityResponse> {
  if (inFlight) return inFlight;

  let task: Promise<ActivityResponse>;
  task = loadActivity()
    .then((activity) => {
      cachedActivity = activity;
      cachedAt = Date.now();
      return activity;
    })
    .finally(() => {
      if (inFlight === task) inFlight = null;
    });
  inFlight = task;

  return task;
}

async function loadActivity(): Promise<ActivityResponse> {
  const [latestTrack, latestPullRequest] = await Promise.all([
    getLatestTrack(),
    getLatestPullRequest(),
  ]);
  const items = [latestPullRequest, latestTrack]
    .filter((item): item is ActivityItem => item !== null)
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

  return {
    latest: items[0] ?? null,
    latestTrack,
    latestPullRequest,
    items,
  };
}

async function getLatestTrack(): Promise<Extract<ActivityItem, { type: "track" }> | null> {
  const response = await fetch(NOW_PLAYING_API_URL);
  if (!response.ok) return null;

  const data = (await response.json()) as NowPlayingTracksResponse;
  const newestTrack = [...data.tracks].sort(
    (a, b) => new Date(b.last_played_at).getTime() - new Date(a.last_played_at).getTime()
  )[0];
  if (!newestTrack) return null;

  const track = normalizeTrack(newestTrack);

  return {
    type: "track",
    occurredAt: track.playedAt,
    track,
  };
}

async function getLatestPullRequest(): Promise<Extract<
  ActivityItem,
  { type: "pullRequest" }
> | null> {
  const username = import.meta.env.GITHUB_USERNAME ?? DEFAULT_GITHUB_USERNAME;
  const url = new URL(`${GITHUB_API_URL}/search/issues`);
  url.searchParams.set("q", `type:pr is:open draft:false author:${username}`);
  url.searchParams.set("sort", "updated");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", "1");

  const response = await fetch(url, {
    headers: githubHeaders(),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as GithubPullRequestSearchResponse;
  const latestPullRequest = data.items[0];
  if (!latestPullRequest) return null;

  return {
    type: "pullRequest",
    occurredAt: latestPullRequest.created_at,
    pullRequest: {
      number: latestPullRequest.number,
      title: latestPullRequest.title,
      description: latestPullRequest.body,
      url: latestPullRequest.html_url,
      author: latestPullRequest.user?.login ?? null,
      repo: repoNameFromApiUrl(latestPullRequest.repository_url),
      state: latestPullRequest.state,
      status: getPullRequestStatus(latestPullRequest),
      ...(await getPullRequestDiff(latestPullRequest.pull_request?.url)),
    },
  };
}

function normalizeTrack(track: NowPlayingTrack): Track {
  return {
    name: track.track,
    artist: track.artist,
    album: track.album,
    duration: track.duration,
    artwork: track.artwork,
    playedAt: track.last_played_at,
  };
}

async function getPullRequestDiff(
  url: string | undefined
): Promise<{ additions: number | null; deletions: number | null }> {
  const fallback = { additions: null, deletions: null };
  if (!url) return fallback;

  const response = await fetch(url, {
    headers: githubHeaders(),
  });

  if (!response.ok) return fallback;

  const pullRequest = (await response.json()) as GithubPullRequest;

  return {
    additions: pullRequest.additions ?? null,
    deletions: pullRequest.deletions ?? null,
  };
}

function githubHeaders(): HeadersInit {
  const token = import.meta.env.GITHUB_TOKEN;

  return {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function getPullRequestStatus(
  pullRequest: GithubPullRequest
): "open" | "closed" | "merged" | "draft" {
  if (pullRequest.draft) return "draft";
  if (pullRequest.merged) return "merged";
  return pullRequest.state;
}

function repoNameFromApiUrl(repositoryUrl: string): string {
  return repositoryUrl.replace(`${GITHUB_API_URL}/repos/`, "");
}
