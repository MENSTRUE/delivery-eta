import { useMemo, useState } from "react";
import { Activity, BarChart3, Clock, Layers, MapPin, Plus, ShieldAlert } from "lucide-react";
import { AnalyticsBenchView } from "../components/AnalyticsBenchView";
import { DepartureCurveChart } from "../components/DepartureCurveChart";
import { DispatchQueueView } from "../components/DispatchQueueView";
import { NYCZoneMap } from "../components/NYCZoneMap";
import { useEtaConsole } from "../hooks/useEtaConsole";

type TabId = "simulator" | "queue" | "analytics";

const SHIFT_PRESETS = [
  { label: "06:30 Early", minutes: 6 * 60 + 30 },
  { label: "08:30 Rush", minutes: 8 * 60 + 30 },
  { label: "13:00 Midday", minutes: 13 * 60 },
  { label: "17:30 Peak", minutes: 17 * 60 + 30 },
  { label: "22:30 Night", minutes: 22 * 60 + 30 },
];

export function DispatchConsole() {
  const [activeTab, setActiveTab] = useState<TabId>("simulator");
  const [originQuery, setOriginQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");

  const c = useEtaConsole();

  const filteredOriginZones = useMemo(() => {
    const q = originQuery.trim().toLowerCase();
    if (!q) return c.zones;
    return c.zones.filter(
      (z) =>
        String(z.id).includes(q) ||
        z.name.toLowerCase().includes(q) ||
        z.borough.toLowerCase().includes(q)
    );
  }, [c.zones, originQuery]);

  const filteredDestZones = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    if (!q) return c.zones;
    return c.zones.filter(
      (z) =>
        String(z.id).includes(q) ||
        z.name.toLowerCase().includes(q) ||
        z.borough.toLowerCase().includes(q)
    );
  }, [c.zones, destQuery]);

  const selectedHour = Math.floor(c.minutesOfDay / 60);

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      {/* Top Operational Header */}
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 font-mono text-xs font-bold text-amber-400">
              53
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-white">DeliveryETA</h1>
                <span className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                  NYC TLC Proxy
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pre-Trip Point-to-Point Transit Estimation Console
              </p>
            </div>
          </div>

          {/* View Navigation */}
          <nav className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("simulator")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "simulator"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              Corridor Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("queue")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "queue"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              Dispatch Queue ({c.queue.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("analytics")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "analytics"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
              Model Audit Bench
            </button>
          </nav>

          {/* Live Runtime Telemetry Status */}
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span
              className={`h-2 w-2 rounded-full ${
                c.health?.model_loaded ? "bg-emerald-400" : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300">
              {c.loadingInit
                ? "CONNECTING..."
                : c.health?.model_loaded
                  ? `MODEL: ${c.health.champion_name.toUpperCase()}`
                  : "API OFFLINE"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-5 space-y-5">
        {c.error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <p className="font-semibold">Inference Service Error</p>
              <p className="mt-0.5 text-rose-300/90">
                {c.error}. Ensure FastAPI backend is running on port 8000 with models/champion.joblib present.
              </p>
            </div>
          </div>
        )}

        {activeTab === "simulator" && (
          <>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              {/* Left: Interactive NYC Corridor Map */}
              <div className="xl:col-span-7">
                <NYCZoneMap
                  zones={c.zones}
                  pu={c.pu}
                  du={c.du}
                  onSelectPu={c.setPu}
                  onSelectDu={c.setDu}
                  onSwap={c.swapCorridor}
                  transitMinutes={c.prediction?.transit_eta_minutes ?? null}
                />
              </div>

              {/* Right: Live ETA Readout & Operational Controls */}
              <div className="xl:col-span-5 flex flex-col gap-4">
                {/* Primary ETA Readout Card */}
                <div className="rounded-xl border border-line bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Predicted Dispatch Window
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                      <Activity className="h-3 w-3 text-amber-400" />
                      {c.loadingPredict
                        ? "Scoring..."
                        : c.prediction
                          ? `${c.prediction.inference_ms.toFixed(2)} ms`
                          : "Idle"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-4 border-b border-line pb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase text-slate-400">ML Transit ETA</p>
                      <p className="mt-1 font-mono text-4xl font-semibold tabular-nums text-white">
                        {c.prediction ? c.prediction.transit_eta_minutes.toFixed(1) : "--"}
                        <span className="ml-1 text-base font-normal text-slate-400">min</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-mono uppercase text-amber-400">
                        Total Promise (+Handoff)
                      </p>
                      <p className="mt-1 font-mono text-4xl font-semibold tabular-nums text-amber-300">
                        {c.prediction ? c.prediction.total_eta_minutes.toFixed(1) : "--"}
                        <span className="ml-1 text-base font-normal text-amber-300/70">min</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-xs">
                    <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                      <p className="text-[10px] uppercase text-slate-500">Estimated Arrival</p>
                      <p className="mt-0.5 text-sm font-semibold text-emerald-300 tabular-nums">
                        {c.prediction ? c.prediction.estimated_arrival_local : "--"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                      <p className="text-[10px] uppercase text-slate-500">Empirical Hour Band</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-200 tabular-nums">
                        {c.prediction?.conservative_band_minutes
                          ? `${c.prediction.conservative_band_minutes[0].toFixed(1)} - ${c.prediction.conservative_band_minutes[1].toFixed(1)} min`
                          : "--"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Corridor & Time Controls */}
                <div className="rounded-xl border border-line bg-surface p-5 space-y-4">
                  {/* Origin & Destination Full 1-263 Selectors */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-sky-300 mb-1">
                        Origin Zone (PU 1-263)
                      </label>
                      <input
                        type="text"
                        value={originQuery}
                        onChange={(e) => setOriginQuery(e.target.value)}
                        placeholder="Filter zone ID or name..."
                        className="mb-1.5 w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                      />
                      <select
                        value={c.pu}
                        onChange={(e) => c.setPu(Number(e.target.value))}
                        className="w-full rounded-md border border-line bg-elevated px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                      >
                        {filteredOriginZones.map((z) => (
                          <option key={z.id} value={z.id}>
                            #{z.id} - {z.name} ({z.borough})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase text-amber-300 mb-1">
                        Destination Zone (DU 1-263)
                      </label>
                      <input
                        type="text"
                        value={destQuery}
                        onChange={(e) => setDestQuery(e.target.value)}
                        placeholder="Filter zone ID or name..."
                        className="mb-1.5 w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                      <select
                        value={c.du}
                        onChange={(e) => c.setDu(Number(e.target.value))}
                        className="w-full rounded-md border border-line bg-elevated px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                      >
                        {filteredDestZones.map((z) => (
                          <option key={z.id} value={z.id}>
                            #{z.id} - {z.name} ({z.borough})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Departure Date & Interactive 15-Min Scrubber */}
                  <div className="space-y-2 border-t border-line pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-amber-400" />
                        Departure Local Clock
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={c.date}
                          onChange={(e) => c.setDate(e.target.value)}
                          className="rounded-md border border-line bg-canvas px-2 py-1 font-mono text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
                        />
                        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 font-mono text-xs font-semibold text-amber-300 tabular-nums">
                          {c.timeLabel}
                        </span>
                      </div>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={23 * 60 + 45}
                      step={15}
                      value={c.minutesOfDay}
                      onChange={(e) => c.setMinutesOfDay(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />

                    <div className="flex flex-wrap gap-1.5">
                      {SHIFT_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => c.setMinutesOfDay(p.minutes)}
                          className={`rounded border px-2 py-0.5 font-mono text-[11px] transition ${
                            c.minutesOfDay === p.minutes
                              ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                              : "border-line bg-canvas text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Product Lesson: Operational Curb-to-Door Buffer (Delegation Boundary) */}
                  <div className="space-y-1.5 border-t border-line pt-3">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="uppercase text-slate-300">
                        Operational Handoff Buffer (Outside ML)
                      </span>
                      <span className="text-amber-300 font-semibold tabular-nums">
                        +{c.handoffBuffer.toFixed(0)} min
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={1}
                      value={c.handoffBuffer}
                      onChange={(e) => c.setHandoffBuffer(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                    <p className="text-[11px] text-slate-500">
                      Product Lesson (Delegate): ML estimates road transit; dispatch ops controls curb-to-door dwell time separately.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={c.addCurrentToQueue}
                      disabled={!c.prediction}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 transition"
                    >
                      <Plus className="h-4 w-4" />
                      Queue Scenario for Comparison
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("queue")}
                      className="rounded-lg border border-line bg-elevated px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 transition"
                    >
                      View Queue ({c.queue.length})
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 24-Hour Departure Curve */}
            <DepartureCurveChart
              profile={c.profile}
              selectedHour={selectedHour}
              onSelectHour={(hr) => c.setMinutesOfDay(hr * 60)}
              loading={c.loadingPredict}
            />
          </>
        )}

        {activeTab === "queue" && (
          <DispatchQueueView
            queue={c.queue}
            loadingBatch={c.loadingBatch}
            onLoadPresets={c.loadPresetCorridors}
            onAddCurrent={c.addCurrentToQueue}
            onRemove={c.removeFromQueue}
          />
        )}

        {activeTab === "analytics" && <AnalyticsBenchView analytics={c.analytics} />}
      </main>
    </div>
  );
}
