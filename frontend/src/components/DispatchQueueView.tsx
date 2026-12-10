import { Download, Layers, PlusCircle, Trash2 } from "lucide-react";
import type { QueueEntry } from "../types/eta";

interface Props {
  queue: QueueEntry[];
  loadingBatch: boolean;
  onLoadPresets: () => void;
  onAddCurrent: () => void;
  onRemove: (queueId: string) => void;
}

export function DispatchQueueView({
  queue,
  loadingBatch,
  onLoadPresets,
  onAddCurrent,
  onRemove,
}: Props) {
  const exportCsv = () => {
    if (queue.length === 0) return;
    const headers = [
      "pickup",
      "origin_id",
      "origin_name",
      "destination_id",
      "destination_name",
      "transit_eta_min",
      "handoff_buffer_min",
      "total_eta_min",
      "estimated_arrival_local",
      "empirical_hour_mae_min",
    ];
    const rows = queue.map((q) => [
      q.pickup,
      q.origin.id,
      `"${q.origin.name}"`,
      q.destination.id,
      `"${q.destination.name}"`,
      q.transit_eta_minutes,
      q.handoff_buffer_minutes,
      q.total_eta_minutes,
      q.estimated_arrival_local,
      q.empirical_hour_mae_minutes ?? "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "delivery_eta_dispatch_queue.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-line bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Batch Scenario Comparison
          </p>
          <h2 className="text-base font-semibold text-slate-100">
            Multi-Corridor Dispatch Queue ({queue.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddCurrent}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-slate-500 transition"
          >
            <PlusCircle className="h-3.5 w-3.5 text-amber-400" />
            Add Active Corridor
          </button>
          <button
            type="button"
            onClick={onLoadPresets}
            disabled={loadingBatch}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition"
          >
            <Layers className="h-3.5 w-3.5" />
            {loadingBatch ? "Running Batch..." : "Run 5 Classic NYC Corridors"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={queue.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {queue.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium text-slate-300">Dispatch queue is empty.</p>
          <p className="mt-1 text-xs text-slate-500">
            Add corridors from the Live Simulator or execute the 5-corridor NYC batch benchmark via /api/v1/predict/batch.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-canvas/60 font-mono text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Departure</th>
                <th className="px-4 py-3">Origin (PU)</th>
                <th className="px-4 py-3">Destination (DU)</th>
                <th className="px-4 py-3 text-right">ML Transit</th>
                <th className="px-4 py-3 text-right">Handoff</th>
                <th className="px-4 py-3 text-right">Total Promise</th>
                <th className="px-4 py-3">Arrival</th>
                <th className="px-4 py-3 text-right">Hour MAE Band</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-mono tabular-nums">
              {queue.map((item) => (
                <tr key={item.queueId} className="hover:bg-elevated/60 transition">
                  <td className="px-4 py-3 text-slate-300">{item.pickup}</td>
                  <td className="px-4 py-3 font-sans">
                    <span className="font-mono text-sky-300 mr-1.5">#{item.origin.id}</span>
                    <span className="text-slate-200">{item.origin.name}</span>
                  </td>
                  <td className="px-4 py-3 font-sans">
                    <span className="font-mono text-amber-300 mr-1.5">#{item.destination.id}</span>
                    <span className="text-slate-200">{item.destination.name}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-100 font-semibold">
                    {item.transit_eta_minutes.toFixed(1)}m
                  </td>
                  <td className="px-4 py-3 text-right text-slate-400">
                    +{item.handoff_buffer_minutes.toFixed(1)}m
                  </td>
                  <td className="px-4 py-3 text-right text-amber-300 font-semibold">
                    {item.total_eta_minutes.toFixed(1)}m
                  </td>
                  <td className="px-4 py-3 text-emerald-300">{item.estimated_arrival_local.slice(11)}</td>
                  <td className="px-4 py-3 text-right text-slate-400">
                    {item.conservative_band_minutes
                      ? `${item.conservative_band_minutes[0].toFixed(1)} - ${item.conservative_band_minutes[1].toFixed(1)}m`
                      : "n/a"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onRemove(item.queueId)}
                      className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 transition"
                      aria-label="Remove route"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
