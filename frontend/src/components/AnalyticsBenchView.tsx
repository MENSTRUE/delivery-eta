import { ShieldCheck } from "lucide-react";
import type { AnalyticsOverview } from "../types/eta";

interface Props {
  analytics: AnalyticsOverview | null;
}

export function AnalyticsBenchView({ analytics }: Props) {
  if (!analytics) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-sm text-slate-400">
        Analytics reports unavailable. Verify reports/ directory is populated.
      </div>
    );
  }

  const models = [...(analytics.validation_results || [])].sort((a, b) => a.mae - b.mae);
  const maxMae = Math.max(...models.map((m) => m.mae), 1);
  const tm = analytics.test_metrics;
  const unc = analytics.test_uncertainty;
  const hours = analytics.error_by_hour || [];
  const maxHrMae = Math.max(...hours.map((h) => h.mae), 1);

  return (
    <div className="space-y-5">
      {/* KPI Strip from Real reports/test_metrics.json */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Held-Out Test MAE</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-300">
            {tm ? `${tm.mae.toFixed(3)} min` : "n/a"}
          </p>
          {unc && (
            <p className="mt-1 font-mono text-[11px] text-slate-500">
              95% CI [{unc.mae_ci95[0].toFixed(3)}, {unc.mae_ci95[1].toFixed(3)}]
            </p>
          )}
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Test RMSE / Med AE</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {tm ? `${tm.rmse.toFixed(2)}m` : "n/a"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            Median AE: {tm ? `${tm.median_ae.toFixed(2)} min` : "n/a"}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Within +/- 5 Min</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-300">
            {tm ? `${(tm.within_5min * 100).toFixed(2)}%` : "n/a"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            R2: {tm ? tm.r2.toFixed(4) : "n/a"}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Reload Verification</p>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-semibold text-sky-300">
            <ShieldCheck className="h-5 w-5" />
            {analytics.export_verification?.status || "UNKNOWN"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            Max diff: {analytics.export_verification ? analytics.export_verification.max_abs_diff.toExponential(1) : "n/a"}
          </p>
        </div>
      </div>

      {/* Model Ladder */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Validation Selection Ladder (reports/validation_results.csv)
          </p>
          <h3 className="mt-0.5 text-sm font-semibold text-slate-100">
            Champion Selected Strictly on Validation MAE
          </h3>

          <div className="mt-4 space-y-3">
            {models.map((m, idx) => {
              const pct = (m.mae / maxMae) * 100;
              const isChamp = idx === 0;
              return (
                <div key={m.name}>
                  <div className="mb-1 flex items-center justify-between text-xs font-mono">
                    <span className={isChamp ? "text-amber-300 font-semibold" : "text-slate-300"}>
                      {m.name} {isChamp ? "[CHAMPION]" : ""}
                    </span>
                    <span className="tabular-nums text-slate-300">
                      MAE {m.mae.toFixed(3)}m | R2 {m.r2.toFixed(3)} | {m.seconds.toFixed(1)}s
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-canvas overflow-hidden">
                    <div
                      className={`h-full rounded ${isChamp ? "bg-amber-400" : "bg-slate-600"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hourly Held-Out Error Profile */}
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Empirical Test Error by Departure Hour (reports/error_by_hour.csv)
          </p>
          <h3 className="mt-0.5 text-sm font-semibold text-slate-100">
            Held-Out Test MAE Across 24 Hours (n = 300,000)
          </h3>

          <div className="mt-4 flex h-44 items-end gap-1 pt-4">
            {hours.map((h) => {
              const heightPct = (h.mae / maxHrMae) * 100;
              const isRush = (h.hour >= 8 && h.hour <= 10) || (h.hour >= 15 && h.hour <= 19);
              return (
                <div key={h.hour} className="group relative flex flex-1 flex-col items-center h-full justify-end">
                  <div
                    className={`w-full rounded-t transition ${
                      isRush ? "bg-amber-400/80 group-hover:bg-amber-300" : "bg-sky-500/55 group-hover:bg-sky-400"
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`Hour ${String(h.hour).padStart(2, "0")}:00 | MAE ${h.mae.toFixed(2)}m | Bias ${h.bias.toFixed(2)}m | n=${h.n}`}
                  />
                  {h.hour % 4 === 0 && (
                    <span className="mt-1.5 font-mono text-[10px] text-slate-500">
                      {String(h.hour).padStart(2, "0")}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            Amber bars mark peak traffic hours (08-10, 15-19). Hover bars for exact hourly test MAE and bias.
          </p>
        </div>
      </div>

      {/* Feature Contract & Claim Boundaries */}
      {analytics.feature_contract && (
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Serving Integrity & Leakage Controls (reports/feature_contract.json)
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-lg border border-line bg-canvas p-3.5">
              <p className="font-mono font-semibold text-emerald-300">Allowed Pre-Trip Features</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {analytics.feature_contract.features.map((f) => (
                  <span key={f} className="rounded bg-elevated px-2 py-0.5 font-mono text-[11px] text-slate-200">
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3.5">
              <p className="font-mono font-semibold text-rose-300">Forbidden Post-Trip Fields (422 Rejected)</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {analytics.feature_contract.forbidden.map((f) => (
                  <span key={f} className="rounded bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 font-mono text-[11px] text-rose-300">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Scope note: {analytics.feature_contract.destination_assumption}. Results represent an NYC yellow taxi transit proxy and are not validated on multi-stop parcel routes.
          </p>
        </div>
      )}
    </div>
  );
}
