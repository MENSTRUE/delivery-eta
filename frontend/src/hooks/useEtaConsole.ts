import { useCallback, useEffect, useState } from "react";
import { etaApi } from "../services/api";
import type {
  AnalyticsOverview,
  ETAPredictResponse,
  HealthResponse,
  ProfileResponse,
  QueueEntry,
  ZoneItem,
} from "../types/eta";

const CLASSIC_CORRIDORS = [
  { pu: 161, du: 132, time: "08:30" }, // Midtown Center -> JFK
  { pu: 230, du: 138, time: "09:15" }, // Times Sq -> LaGuardia
  { pu: 87,  du: 255, time: "13:00" }, // Financial District -> Williamsburg
  { pu: 68,  du: 1,   time: "17:30" }, // East Chelsea -> Newark EWR
  { pu: 236, du: 65,  time: "18:15" }, // Upper East Side -> Downtown Brooklyn
];

export function useEtaConsole() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);

  const [pu, setPu] = useState<number>(161);
  const [du, setDu] = useState<number>(132);
  const [date, setDate] = useState<string>("2026-08-18");
  const [minutesOfDay, setMinutesOfDay] = useState<number>(8 * 60 + 30);
  const [handoffBuffer, setHandoffBuffer] = useState<number>(4);

  const [prediction, setPrediction] = useState<ETAPredictResponse | null>(null);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [queue, setQueue] = useState<QueueEntry[]>([]);

  const [loadingInit, setLoadingInit] = useState<boolean>(true);
  const [loadingPredict, setLoadingPredict] = useState<boolean>(false);
  const [loadingBatch, setLoadingBatch] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const hh = String(Math.floor(minutesOfDay / 60)).padStart(2, "0");
  const mm = String(minutesOfDay % 60).padStart(2, "0");
  const pickupIso = `${date}T${hh}:${mm}:00`;

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      setLoadingInit(true);
      setError(null);
      try {
        const [hRes, zRes, aRes] = await Promise.all([
          etaApi.health(),
          etaApi.zones(false),
          etaApi.analyticsOverview(),
        ]);
        if (!active) return;
        setHealth(hRes);
        setZones(zRes.zones);
        setAnalytics(aRes);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Backend API unreachable");
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const runLiveEstimate = useCallback(async () => {
    if (!health?.model_loaded) return;
    setLoadingPredict(true);
    setError(null);
    try {
      const [singleRes, profileRes] = await Promise.all([
        etaApi.predict({
          pickup: pickupIso,
          pu,
          du,
          handoff_buffer_min: handoffBuffer,
        }),
        etaApi.profile({
          date,
          pu,
          du,
          handoff_buffer_min: handoffBuffer,
        }),
      ]);
      setPrediction(singleRes);
      setProfile(profileRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction request failed");
    } finally {
      setLoadingPredict(false);
    }
  }, [health?.model_loaded, pickupIso, pu, du, date, handoffBuffer]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runLiveEstimate();
    }, 140);
    return () => clearTimeout(timer);
  }, [runLiveEstimate]);

  const swapCorridor = () => {
    setPu(du);
    setDu(pu);
  };

  const addCurrentToQueue = () => {
    if (!prediction) return;
    const entry: QueueEntry = {
      ...prediction,
      queueId: `${prediction.origin.id}-${prediction.destination.id}-${Date.now()}`,
    };
    setQueue((prev) => [entry, ...prev]);
  };

  const removeFromQueue = (queueId: string) => {
    setQueue((prev) => prev.filter((item) => item.queueId !== queueId));
  };

  const loadPresetCorridors = async () => {
    setLoadingBatch(true);
    setError(null);
    try {
      const res = await etaApi.batch(
        CLASSIC_CORRIDORS.map((c) => ({
          pickup: `${date}T${c.time}:00`,
          pu: c.pu,
          du: c.du,
          handoff_buffer_min: handoffBuffer,
        }))
      );
      const entries: QueueEntry[] = res.results.map((r, idx) => ({
        ...r,
        queueId: `preset-${r.origin.id}-${r.destination.id}-${Date.now()}-${idx}`,
      }));
      setQueue(entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Batch inference failed");
    } finally {
      setLoadingBatch(false);
    }
  };

  return {
    health,
    zones,
    analytics,
    pu,
    setPu,
    du,
    setDu,
    date,
    setDate,
    minutesOfDay,
    setMinutesOfDay,
    timeLabel: `${hh}:${mm}`,
    handoffBuffer,
    setHandoffBuffer,
    prediction,
    profile,
    queue,
    loadingInit,
    loadingPredict,
    loadingBatch,
    error,
    swapCorridor,
    addCurrentToQueue,
    removeFromQueue,
    loadPresetCorridors,
  };
}
