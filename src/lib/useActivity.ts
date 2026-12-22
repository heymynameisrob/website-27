import {
  getCurrentInstance,
  onMounted,
  onUnmounted,
  readonly,
  ref,
  shallowRef,
} from "vue";
import type { ActivityResponse } from "./activity.types";

const ACTIVITY_URL = "/api/activity";
const REFRESH_INTERVAL_MS = 30_000;
const MAX_ATTEMPTS = 4;
const RETRY_BASE_DELAY_MS = 1_000;

const data = shallowRef<ActivityResponse | null>(null);
const error = shallowRef<Error | null>(null);
const isLoading = ref(false);
const isRefreshing = ref(false);
const lastUpdatedAt = shallowRef<number | null>(null);

let activeConsumers = 0;
let inFlight: Promise<void> | null = null;
let pendingRefresh = false;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
let abortController: AbortController | null = null;
let visibilityHandler: (() => void) | null = null;

/** Seeds the shared cache before the first fetch. */
export function seedActivity(initialData: ActivityResponse) {
  if (data.value !== null) return;

  data.value = initialData;
}

/** Fetches activity, shares a memory cache, and refreshes on visibility or a 30s timer. */
export function useActivity() {
  if (getCurrentInstance()) {
    onMounted(start);
    onUnmounted(stop);
  } else if (typeof window !== "undefined") {
    start();
  }

  return {
    data: readonly(data),
    error: readonly(error),
    isLoading: readonly(isLoading),
    isRefreshing: readonly(isRefreshing),
    refresh,
  };
}

function start() {
  activeConsumers += 1;

  if (activeConsumers === 1) {
    attachVisibilityListener();
  }

  if (inFlight) return;

  if (data.value && lastUpdatedAt.value !== null) {
    const elapsed = Date.now() - lastUpdatedAt.value;
    if (elapsed >= REFRESH_INTERVAL_MS) {
      void refresh();
    } else {
      scheduleRefresh(REFRESH_INTERVAL_MS - elapsed);
    }
    return;
  }

  void refresh();
}

function stop() {
  if (activeConsumers === 0) return;

  activeConsumers -= 1;

  if (activeConsumers > 0) return;

  clearRefreshTimer();
  detachVisibilityListener();
  pendingRefresh = inFlight !== null;
  abortController?.abort();
  abortController = null;
}

function refresh(): Promise<void> {
  if (inFlight) {
    pendingRefresh = true;
    return inFlight;
  }

  clearRefreshTimer();
  pendingRefresh = false;

  let task: Promise<void>;
  task = performFetch().finally(() => {
    if (inFlight !== task) return;

    inFlight = null;

    if (activeConsumers === 0) return;

    if (pendingRefresh) {
      pendingRefresh = false;
      void refresh();
      return;
    }

    scheduleRefresh();
  });
  inFlight = task;

  return task;
}

async function performFetch() {
  const hasData = data.value !== null;
  isLoading.value = !hasData;
  isRefreshing.value = hasData;
  error.value = null;

  const controller = new AbortController();
  abortController = controller;
  const { signal } = controller;

  try {
    const nextData = await fetchWithRetry(signal);
    if (signal.aborted) return;

    data.value = nextData;
    lastUpdatedAt.value = Date.now();
  } catch (cause) {
    if (signal.aborted || isAbortError(cause)) return;

    error.value = toError(cause);
  } finally {
    if (abortController === controller) {
      abortController = null;
      isLoading.value = false;
      isRefreshing.value = false;
    }
  }
}

async function fetchWithRetry(signal: AbortSignal): Promise<ActivityResponse> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    if (signal.aborted) throw createAbortError();

    try {
      const response = await fetch(ACTIVITY_URL, {
        signal,
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Activity request failed with status ${response.status}`);
      }

      return (await response.json()) as ActivityResponse;
    } catch (cause) {
      if (signal.aborted || isAbortError(cause)) throw cause;

      lastError = cause;

      if (attempt < MAX_ATTEMPTS) {
        await delay(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1), signal);
      }
    }
  }

  throw toError(lastError);
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      reject(createAbortError());
    }

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function scheduleRefresh(delayMs = REFRESH_INTERVAL_MS) {
  clearRefreshTimer();

  if (activeConsumers === 0) return;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;

  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    void refresh();
  }, Math.max(0, delayMs));
}

function clearRefreshTimer() {
  if (refreshTimer === null) return;
  clearTimeout(refreshTimer);
  refreshTimer = null;
}

function attachVisibilityListener() {
  if (typeof document === "undefined") return;

  visibilityHandler = () => {
    if (document.visibilityState === "visible") {
      if (inFlight) {
        pendingRefresh = true;
      } else {
        void refresh();
      }
      return;
    }

    clearRefreshTimer();
  };

  document.addEventListener("visibilitychange", visibilityHandler);
}

function detachVisibilityListener() {
  if (!visibilityHandler || typeof document === "undefined") return;

  document.removeEventListener("visibilitychange", visibilityHandler);
  visibilityHandler = null;
}

function createAbortError(): Error {
  const abortError = new Error("Activity request aborted");
  abortError.name = "AbortError";
  return abortError;
}

function isAbortError(cause: unknown): boolean {
  return cause instanceof Error && cause.name === "AbortError";
}

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error("Activity request failed");
}
