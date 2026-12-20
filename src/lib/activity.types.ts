export type NowPlayingTrack = {
  track_key: string;
  artist: string;
  track: string;
  album: string;
  duration: number;
  artwork: string;
  last_played_at: string;
  id: number;
  createdAt: string;
  updatedAt: string;
};

export type NowPlayingTracksResponse = {
  tracks: NowPlayingTrack[];
};

export type Track = {
  name: string;
  artist: string;
  album: string;
  duration: number;
  artwork: string;
  playedAt: string;
};

export type GithubPullRequest = {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  repository_url: string;
  created_at: string;
  state: "open" | "closed";
  draft?: boolean;
  merged?: boolean;
  additions?: number;
  deletions?: number;
  pull_request?: {
    url: string;
  };
  user: {
    login: string;
  } | null;
};

export type GithubPullRequestSearchResponse = {
  items: GithubPullRequest[];
};

export type ActivityItem =
  | {
      type: "track";
      occurredAt: string;
      track: Track;
    }
  | {
      type: "pullRequest";
      occurredAt: string;
      pullRequest: {
        number: number;
        title: string;
        description: string | null;
        url: string;
        author: string | null;
        repo: string;
        state: "open" | "closed";
        status: "open" | "closed" | "merged" | "draft";
        additions: number | null;
        deletions: number | null;
      };
    };

export type ActivityResponse = {
  latest: ActivityItem | null;
  latestTrack: Extract<ActivityItem, { type: "track" }> | null;
  latestPullRequest: Extract<ActivityItem, { type: "pullRequest" }> | null;
  items: ActivityItem[];
};
