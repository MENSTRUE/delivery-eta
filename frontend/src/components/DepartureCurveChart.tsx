import { useState } from "react";
import type { ProfileResponse } from "../types/eta";

interface Props {
  profile: ProfileResponse | null;
  selectedHour: number;
  onSelectHour: (hour: number) => void;
  loading: boolean;
}

export function DepartureCurveChart({
  profile,
  selectedHour,
  onSelectHour,
  loading,
}: Props) {
  const [hoverHour, setHoverHour] = useState<number | null>(null);

  if (!profile) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5 text-sm text-slate-400">
        {loading ? "Computing 24-hour departure curve via LightGBM..." : "No departure curve loaded."}
      </div>
    );
  }

  const pts = profile.points;
  const width = 820;
  const height = 220;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 34;

  const vals = pts.map((p) => p.transit_eta_minutes);
  const minVal = Math.max(0, Math.floor(Math.min(...vals) - 3));
  const maxVal = Math.ceil(Math.max(...vals) + 4);
  const span = Math.max(1, maxVal - minVal);

  const xOf = (h: number) => padL + (h / 23) * (width - padL - padR);
  const yOf = (v: number) => padT + (1 - (v - minVal) / span) * (height - padT - padB);

  const lineD = pts
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${xOf(p.hour).toFixed(1)} ${yOf(p.transit_eta_minutes).toFixed(1)}`)
    .join(" ");

  const areaD = `${lineD} L ${xOf(23).toFixed(1)} ${(height - padB).toFixed(1)} L ${xOf(0).toFixed(1)} ${(height - padB).toFixed(1)} Z`;

  const activePoint = pts[hoverHour ?? selectedHour] || pts[selectedHour];
  const yTicks = 4;

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            24-Hour Departure Sensitivity (Live Batch Inference)
          </p>
          <h3 className="text-sm font-semibold text-slate-100">
            Zone {profile.origin.id} ({profile.origin.name}) to Zone {profile.destination.id} ({profile.destination.name})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
            Off-Peak Best: {profile.fastest_hour.label} ({profile.fastest_hour.transit_eta_minutes.toFixed(1)}m)
          </div>
          <div className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-300">
            Peak Max: {profile.slowest_hour.label} ({profile.slowest_hour.transit_eta_minutes.toFixed(1)}m)
          </div>
          <div className="rounded-md border border-line bg-elevated px-2.5 py-1 text-slate-300">
            Spread: +{profile.peak_penalty_minutes.toFixed(1)}m
          </div>
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
          <defs>
            <linearGradient id="etaArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {Array.from({ length: yTicks + 1 }).map((_, i) => {
            const v = minVal + (span * i) / yTicks;
            const y = yOf(v);
            return (
              <g key={i}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1E2734" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {v.toFixed(0)}m
                </text>
              </g>
            );
          })}

          <path d={areaD} fill="url(#etaArea)" />
          <path d={lineD} fill="none" stroke="#F59E0B" strokeWidth="2.2" />

          {/* Selected Hour Reference Line */}
          <line
            x1={xOf(selectedHour)}
            y1={padT}
            x2={xOf(selectedHour)}
            y2={height - padB}
            stroke="#38BDF8"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />

          {pts.map((p) => {
            const x = xOf(p.hour);
            const y = yOf(p.transit_eta_minutes);
            const isSel = p.hour === selectedHour;
            const isBest = p.hour === profile.fastest_hour.hour;
            const isWorst = p.hour === profile.slowest_hour.hour;
            return (
              <g
                key={p.hour}
                onClick={() => onSelectHour(p.hour)}
                onMouseEnter={() => setHoverHour(p.hour)}
                onMouseLeave={() => setHoverHour(null)}
                className="cursor-pointer"
              >
                <rect x={x - 14} y={padT} width={28} height={height - padT - padB} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={isSel ? 5.5 : hoverHour === p.hour ? 5 : isBest || isWorst ? 4 : 2.8}
                  fill={isSel ? "#38BDF8" : isBest ? "#10B981" : isWorst ? "#F43F5E" : "#F59E0B"}
                  stroke="#090C10"
                  strokeWidth="1.5"
                />
                {p.hour % 3 === 0 && (
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    fill={isSel ? "#38BDF8" : "#64748B"}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs text-slate-400 font-mono">
          <span>
            Inspecting {activePoint.label}: ML Transit{" "}
            <strong className="text-slate-100">{activePoint.transit_eta_minutes.toFixed(2)} min</strong>
            {" | "}Total w/ Buffer{" "}
            <strong className="text-amber-300">{activePoint.total_eta_minutes.toFixed(2)} min</strong>
            {activePoint.empirical_hour_mae_minutes !== null && (
              <>
                {" | "}Test Hour MAE{" "}
                <strong className="text-slate-200">+/-{activePoint.empirical_hour_mae_minutes.toFixed(2)}m</strong>
              </>
            )}
          </span>
          <span>Click any hour node to shift dispatch clock ({profile.inference_ms.toFixed(1)} ms batch)</span>
        </div>
      </div>
    </div>
  );
}
