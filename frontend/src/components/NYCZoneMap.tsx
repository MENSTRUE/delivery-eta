import { useMemo, useState } from "react";
import { ArrowRightLeft, Crosshair } from "lucide-react";
import type { ZoneItem } from "../types/eta";

interface Props {
  zones: ZoneItem[];
  pu: number;
  du: number;
  onSelectPu: (id: number) => void;
  onSelectDu: (id: number) => void;
  onSwap: () => void;
  transitMinutes: number | null;
}

const BOROUGH_COLORS: Record<string, string> = {
  Manhattan: "#38BDF8",
  Brooklyn: "#A78BFA",
  Queens: "#34D399",
  Bronx: "#FB7185",
  "Staten Island": "#94A3B8",
  EWR: "#F59E0B",
};

export function NYCZoneMap({
  zones,
  pu,
  du,
  onSelectPu,
  onSelectDu,
  onSwap,
  transitMinutes,
}: Props) {
  const [pickMode, setPickMode] = useState<"origin" | "destination">("origin");
  const [hovered, setHovered] = useState<ZoneItem | null>(null);

  const hubZones = useMemo(
    () => zones.filter((z) => z.hub && z.x !== null && z.y !== null),
    [zones]
  );

  const originHub = useMemo(() => hubZones.find((z) => z.id === pu) || null, [hubZones, pu]);
  const destHub = useMemo(() => hubZones.find((z) => z.id === du) || null, [hubZones, du]);

  const arcPath = useMemo(() => {
    if (!originHub || !destHub || originHub.x === null || originHub.y === null || destHub.x === null || destHub.y === null) {
      return null;
    }
    if (originHub.id === destHub.id) return null;
    const mx = (originHub.x + destHub.x) / 2;
    const my = (originHub.y + destHub.y) / 2;
    const dx = destHub.x - originHub.x;
    const dy = destHub.y - originHub.y;
    const dist = Math.hypot(dx, dy);
    const lift = Math.min(95, dist * 0.24);
    const cx = mx - (dy / Math.max(dist, 1)) * lift;
    const cy = my + (dx / Math.max(dist, 1)) * lift - 20;
    return {
      d: `M ${originHub.x} ${originHub.y} Q ${cx} ${cy} ${destHub.x} ${destHub.y}`,
      midX: (originHub.x + 2 * cx + destHub.x) / 4,
      midY: (originHub.y + 2 * cy + destHub.y) / 4,
    };
  }, [originHub, destHub]);

  const handleNodeClick = (zoneId: number) => {
    if (pickMode === "origin") {
      onSelectPu(zoneId);
      setPickMode("destination");
    } else {
      onSelectDu(zoneId);
      setPickMode("origin");
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-line bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Spatial Corridor Selector
          </p>
          <h2 className="text-sm font-semibold text-slate-100">
            NYC TLC Transit Network Schematic
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPickMode("origin")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                pickMode === "origin"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              Pick Origin
            </button>
            <button
              type="button"
              onClick={() => setPickMode("destination")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                pickMode === "destination"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              Pick Destination
            </button>
          </div>

          <button
            type="button"
            onClick={onSwap}
            title="Reverse origin and destination"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800 transition"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            Reverse
          </button>
        </div>
      </div>

      <div className="relative bg-[#080B0F] select-none">
        <svg viewBox="0 0 960 675" className="w-full h-auto block">
          <defs>
            <pattern id="grid40" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#151D27" strokeWidth="1" />
            </pattern>
            <marker
              id="arrowAmber"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#F59E0B" />
            </marker>
          </defs>

          <rect width="960" height="675" fill="url(#grid40)" />

          {/* Stylized Borough Landmass Polygons */}
          {/* Bronx */}
          <path
            d="M 445 40 L 620 40 L 650 155 L 555 180 L 455 150 Z"
            fill="#121821"
            stroke="#222D3D"
            strokeWidth="1.5"
          />
          {/* Manhattan */}
          <path
            d="M 420 96 L 456 108 L 468 242 L 454 398 L 394 508 L 352 496 L 348 345 L 392 178 Z"
            fill="#141D29"
            stroke="#2B3A4E"
            strokeWidth="1.5"
          />
          {/* Queens */}
          <path
            d="M 505 225 L 700 185 L 865 235 L 885 538 L 745 552 L 622 440 L 502 325 Z"
            fill="#111820"
            stroke="#222D3D"
            strokeWidth="1.5"
          />
          {/* Brooklyn */}
          <path
            d="M 498 332 L 618 440 L 668 595 L 430 638 L 386 545 L 444 452 Z"
            fill="#121822"
            stroke="#222D3D"
            strokeWidth="1.5"
          />
          {/* Staten Island */}
          <path
            d="M 162 560 L 298 548 L 315 650 L 145 655 Z"
            fill="#10161E"
            stroke="#222D3D"
            strokeWidth="1.5"
          />
          {/* NJ / EWR Corridor */}
          <path
            d="M 42 385 L 220 385 L 220 520 L 42 520 Z"
            fill="#10151C"
            stroke="#242C38"
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />

          {/* Borough Labels */}
          <text x="545" y="114" fill="#3B495E" fontSize="13" fontWeight="600" letterSpacing="3">
            BRONX
          </text>
          <text x="275" y="295" fill="#3B495E" fontSize="12" fontWeight="600" letterSpacing="2.5">
            HUDSON RIVER
          </text>
          <text x="720" y="340" fill="#3B495E" fontSize="14" fontWeight="600" letterSpacing="3">
            QUEENS
          </text>
          <text x="520" y="582" fill="#3B495E" fontSize="14" fontWeight="600" letterSpacing="3">
            BROOKLYN
          </text>
          <text x="172" y="592" fill="#3B495E" fontSize="11" fontWeight="600" letterSpacing="2">
            STATEN ISLAND
          </text>
          <text x="64" y="416" fill="#526075" fontSize="11" fontWeight="600" letterSpacing="2">
            NEWARK CORRIDOR
          </text>

          {/* Corridor Arc */}
          {arcPath && (
            <g>
              <path
                d={arcPath.d}
                fill="none"
                stroke="#F59E0B"
                strokeOpacity="0.22"
                strokeWidth="7"
              />
              <path
                d={arcPath.d}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.5"
                markerEnd="url(#arrowAmber)"
                className="corridor-arc"
              />
              {transitMinutes !== null && (
                <g transform={`translate(${arcPath.midX}, ${arcPath.midY})`}>
                  <rect
                    x="-46"
                    y="-14"
                    width="92"
                    height="26"
                    rx="6"
                    fill="#090C10"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#FCD34D"
                    fontSize="11.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {transitMinutes.toFixed(1)} min
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Clickable Zone Hub Nodes */}
          {hubZones.map((z) => {
            if (z.x === null || z.y === null) return null;
            const isOrigin = z.id === pu;
            const isDest = z.id === du;
            const isHovered = hovered?.id === z.id;
            const baseColor = BOROUGH_COLORS[z.borough] || "#94A3B8";

            return (
              <g
                key={z.id}
                transform={`translate(${z.x}, ${z.y})`}
                onClick={() => handleNodeClick(z.id)}
                onMouseEnter={() => setHovered(z)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                {(isOrigin || isDest) && (
                  <circle
                    r="14"
                    fill={isOrigin ? "#38BDF8" : "#F59E0B"}
                    fillOpacity="0.18"
                    stroke={isOrigin ? "#38BDF8" : "#F59E0B"}
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  r={isOrigin || isDest ? 6.5 : isHovered ? 6 : 4.2}
                  fill={isOrigin ? "#38BDF8" : isDest ? "#F59E0B" : baseColor}
                  stroke="#090C10"
                  strokeWidth="1.5"
                />
                {(isOrigin || isDest || z.id === 1 || z.id === 132 || z.id === 138) && (
                  <text
                    x="10"
                    y="4"
                    fill={isOrigin ? "#7DD3FC" : isDest ? "#FCD34D" : "#CBD5E1"}
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={isOrigin || isDest ? "600" : "500"}
                  >
                    {isOrigin ? `PU ${z.id}` : isDest ? `DU ${z.id}` : z.name.split(" ")[0]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Inspector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface/95 px-4 py-2 text-xs">
          <div className="flex items-center gap-3 text-slate-300">
            <span className="font-mono text-[11px] text-slate-400">
              {hovered
                ? `ZONE #${hovered.id} - ${hovered.name} (${hovered.borough})`
                : `Click any hub node to assign ${pickMode.toUpperCase()} (or search all 263 TLC zones at right)`}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Origin (PU)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Destination (DU)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
