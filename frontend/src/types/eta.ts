export interface ZoneItem {
  id: number;
  name: string;
  borough: string;
  hub: boolean;
  x: number | null;
  y: number | null;
}

export interface ETAPredictRequest {
  pickup: string;
  pu: number;
  du: number;
  handoff_buffer_min: number;
}

export interface ETAPredictResponse {
  pickup: string;
  origin: ZoneItem;
  destination: ZoneItem;
  transit_eta_minutes: number;
  handoff_buffer_minutes: number;
  total_eta_minutes: number;
  estimated_arrival_local: string;
  empirical_hour_mae_minutes: number | null;
  empirical_hour_bias_minutes: number | null;
  conservative_band_minutes: [number, number] | null;
  model_name: string;
  model_kind: string;
  inference_ms: number;
  proxy_notice: string;
}

export interface HourlyPoint {
  hour: number;
  label: string;
  transit_eta_minutes: number;
  total_eta_minutes: number;
  empirical_hour_mae_minutes: number | null;
}

export interface ProfileResponse {
  date: string;
  origin: ZoneItem;
  destination: ZoneItem;
  handoff_buffer_minutes: number;
  points: HourlyPoint[];
  fastest_hour: HourlyPoint;
  slowest_hour: HourlyPoint;
  peak_penalty_minutes: number;
  model_name: string;
  inference_ms: number;
}

export interface BatchPredictResponse {
  count: number;
  total_inference_ms: number;
  results: ETAPredictResponse[];
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  champion_name: string;
  model_kind: string;
  hourly_error_hours_loaded: number;
}

export interface ValidationRow {
  name: string;
  kind: string;
  seconds: number;
  mae: number;
  rmse: number;
  median_ae: number;
  r2: number;
  p90_ae: number;
  within_5min: number;
  bias_minutes: number;
}

export interface HourlyErrorRow {
  hour: number;
  n: number;
  mae: number;
  bias: number;
}

export interface AnalyticsOverview {
  champion: {
    name: string;
    kind: string;
    selection: string;
  } | null;
  test_metrics: {
    mae: number;
    rmse: number;
    median_ae: number;
    r2: number;
    p90_ae: number;
    within_5min: number;
    bias_minutes: number;
  } | null;
  test_uncertainty: {
    method: string;
    mae_ci95: [number, number];
    days: number;
  } | null;
  split_summary: {
    counts: Record<string, number>;
    months: Record<string, string[]>;
  } | null;
  feature_contract: {
    features: string[];
    forbidden: string[];
    destination_assumption: string;
  } | null;
  export_verification: {
    status: string;
    rows: number;
    max_abs_diff: number;
    format: string;
  } | null;
  validation_results: ValidationRow[];
  error_by_hour: HourlyErrorRow[];
}

export interface QueueEntry extends ETAPredictResponse {
  queueId: string;
}
