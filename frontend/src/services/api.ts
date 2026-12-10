import type {
  AnalyticsOverview,
  BatchPredictResponse,
  ETAPredictRequest,
  ETAPredictResponse,
  HealthResponse,
  ProfileResponse,
  ZoneItem,
} from "../types/eta";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const payload = await res.json();
      if (typeof payload?.detail === "string") {
        detail = payload.detail;
      } else if (Array.isArray(payload?.detail) && payload.detail[0]?.msg) {
        detail = payload.detail[0].msg;
      }
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export const etaApi = {
  health: () => requestJson<HealthResponse>("/health"),
  zones: (hubsOnly = false) =>
    requestJson<{ count: number; zones: ZoneItem[] }>(
      `/api/v1/zones?hubs_only=${hubsOnly ? "true" : "false"}`
    ),
  predict: (payload: ETAPredictRequest) =>
    requestJson<ETAPredictResponse>("/api/v1/predict", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  profile: (payload: { date: string; pu: number; du: number; handoff_buffer_min: number }) =>
    requestJson<ProfileResponse>("/api/v1/predict/profile", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  batch: (items: ETAPredictRequest[]) =>
    requestJson<BatchPredictResponse>("/api/v1/predict/batch", {
      method: "POST",
      body: JSON.stringify({ items }),
    }),
  analyticsOverview: () => requestJson<AnalyticsOverview>("/api/v1/analytics/overview"),
};
