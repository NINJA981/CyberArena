import { useMemo, useState } from "react";
import { useSimulation } from "@/lib/simulation/useSimulation";
import type { SimNode } from "@/lib/simulation/types";

const NODE_W = 178;
const NODE_H = 78;
const COL_W = 220;
const ROW_H = 116;

const statusColor: Record<SimNode["status"], string> = {
  healthy: "var(--success)",
  attacking: "var(--warning)",
  compromised: "var(--danger)",
  recovering: "var(--primary)",
};

const statusLabel: Record<SimNode["status"], string> = {
  healthy: "Healthy",
  attacking: "Under Attack",
  compromised: "Compromised",
  recovering: "Recovering",
};

export function NetworkTopology({ onNodeClick }: { onNodeClick?: (id: string) => void }) {
  const sim = useSimulation();
  const [hover, setHover] = useState<string | null>(null);

  const layout = useMemo(() => {
    const tiers = Array.from(new Set(sim.nodes.map((n) => n.tier))).sort((a, b) => a - b);
    const positions = new Map<string, { x: number; y: number }>();
    const maxColSpread = Math.max(...sim.nodes.map((n) => Math.abs(n.col)));
    const width = Math.max(640, (maxColSpread * 2 + 2) * COL_W);
    sim.nodes.forEach((n) => {
      const tierIndex = tiers.indexOf(n.tier);
      const y = 40 + tierIndex * ROW_H;
      const x = width / 2 + n.col * COL_W - NODE_W / 2;
      positions.set(n.id, { x, y });
    });
    const height = 40 + tiers.length * ROW_H + 20;
    return { positions, width, height };
  }, [sim.nodes]);

  const activeKey = (a: string, b: string) => `${a}__${b}`;
  const activeSet = useMemo(() => {
    const m = new Map<string, "red" | "blue">();
    sim.activeEdges.forEach((e) => m.set(activeKey(e.from, e.to), e.team));
    return m;
  }, [sim.activeEdges]);

  return (
    <div className="relative h-full w-full overflow-auto rounded-2xl border border-border bg-surface/20 shadow-sm">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface/40 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80 font-mono">
            Network Topology
          </span>
          <span className="text-[11px] text-muted-foreground/70 font-mono">
            enterprise · 11 assets · 3 tiers
          </span>
        </div>
        <Legend />
      </div>

      <svg width={layout.width} height={layout.height} className="block">
        {/* Edges */}
        {sim.edges.map((e) => {
          const a = layout.positions.get(e.from);
          const b = layout.positions.get(e.to);
          if (!a || !b) return null;
          const x1 = a.x + NODE_W / 2;
          const y1 = a.y + NODE_H;
          const x2 = b.x + NODE_W / 2;
          const y2 = b.y;
          const mx = (x1 + x2) / 2;
          const d = `M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`;
          const team = activeSet.get(activeKey(e.from, e.to));
          const isHover = hover && (hover === e.from || hover === e.to);
          const baseStroke = isHover ? "var(--border-strong)" : "var(--border)";
          const stroke =
            team === "red" ? "var(--danger)" : team === "blue" ? "var(--primary)" : baseStroke;
          return (
            <g key={`${e.from}-${e.to}`}>
              <path d={d} fill="none" stroke={baseStroke} strokeWidth={1} />
              {team && (
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={1.75}
                  className="flow-dashed"
                />
              )}
              {/* hidden midpoint for any future tooltips */}
              <circle cx={mx} cy={(y1 + y2) / 2} r={0} />
            </g>
          );
        })}

        {/* Nodes */}
        {sim.nodes.map((n) => {
          const p = layout.positions.get(n.id)!;
          const color = statusColor[n.status];
          const isHover = hover === n.id;
          const isFiltered = sim.filteredNodeId === n.id;
          return (
            <g
              key={n.id}
              transform={`translate(${p.x} ${p.y})`}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onNodeClick?.(n.id)}
              style={{ cursor: "pointer" }}
            >
              <rect
                width={NODE_W}
                height={NODE_H}
                rx={12}
                fill="var(--surface)"
                stroke={isFiltered ? "var(--primary)" : isHover ? color : "var(--border-strong)"}
                strokeWidth={isFiltered ? 2.5 : isHover ? 1.5 : 1}
                className={isFiltered ? "animate-pulse" : ""}
              />
              {/* status accent bar */}
              <rect x={0} y={0} width={3} height={NODE_H} rx={2} fill={color} />
              {/* pulse dot for active states */}
              {n.status !== "healthy" && (
                <circle cx={NODE_W - 12} cy={12} r={4} fill={color} className="node-pulse" />
              )}
              {n.status === "healthy" && (
                <circle cx={NODE_W - 12} cy={12} r={3} fill={color} opacity={0.7} />
              )}

              {/* Active protections indicator (Shield Badge) */}
              {n.activeProtections.length > 0 && (
                <g transform={`translate(${NODE_W - 32}, 6)`}>
                  <path
                    d="M 0,0 L 7,-2.5 L 14,0 L 14,4.5 C 14,9 7,11.5 7,11.5 C 7,11.5 0,9 0,4.5 Z"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth={1}
                  />
                  <path
                    d="M 1.5,1.2 L 7,-0.8 L 12.5,1.2 L 12.5,4.5 C 12.5,7.7 7,10.2 7,10.2 C 7,10.2 1.5,7.7 1.5,4.5 Z"
                    fill="var(--primary)"
                    opacity={0.5}
                  />
                </g>
              )}

              <foreignObject x={10} y={6} width={NODE_W - 20} height={NODE_H - 12}>
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="font-mono text-[11px] font-medium text-foreground leading-tight">
                      {n.hostname}
                    </div>
                    <div className="text-[10px] text-muted-foreground leading-tight">{n.os}</div>
                  </div>
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex flex-1 items-center gap-1">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${n.risk}%`,
                            background:
                              n.risk >= 60
                                ? "var(--danger)"
                                : n.risk >= 35
                                  ? "var(--warning)"
                                  : "var(--success)",
                          }}
                        />
                      </div>
                      <span className="font-mono text-[9px] text-muted-foreground">R{n.risk}</span>
                    </div>
                    <span className="font-mono text-[9px]" style={{ color }}>
                      {n.health}%
                    </span>
                  </div>
                </div>
              </foreignObject>
            </g>
          );
        })}
      </svg>

      {/* Hover detail */}
      {hover && <NodeDetail node={sim.nodes.find((n) => n.id === hover)!} />}
    </div>
  );
}

function NodeDetail({ node }: { node: SimNode }) {
  const color = statusColor[node.status];
  return (
    <div className="pointer-events-none absolute bottom-4 left-4 w-72 rounded-xl border border-border bg-surface-2/95 p-4 shadow-xl backdrop-blur-md stream-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[12px] font-medium text-foreground">{node.hostname}</div>
          <div className="text-[10px] text-muted-foreground/80 mt-0.5">
            {node.os} · {node.owner}
          </div>
        </div>
        <span
          className="rounded px-1.5 py-0.5 text-[9px] font-mono font-medium"
          style={{ color, borderColor: `${color}33`, background: `${color}0d`, borderWidth: "1px" }}
        >
          {statusLabel[node.status]}
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1">
        {node.services.map((s) => (
          <span
            key={s}
            className="rounded border border-border bg-surface/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground/85"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-2 text-[10px]">
        <div className="rounded border border-border bg-surface/40 p-2">
          <div className="text-muted-foreground/75 font-mono text-[9px]">Risk</div>
          <div className="font-mono text-foreground font-semibold text-[11px] mt-0.5">
            {node.risk}
          </div>
        </div>
        <div className="rounded border border-border bg-surface/40 p-2">
          <div className="text-muted-foreground/75 font-mono text-[9px]">Health</div>
          <div className="font-mono text-foreground font-semibold text-[11px] mt-0.5">
            {node.health}%
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend() {
  const items: { label: string; color: string }[] = [
    { label: "Healthy", color: "var(--success)" },
    { label: "Attacking", color: "var(--warning)" },
    { label: "Compromised", color: "var(--danger)" },
    { label: "Recovering", color: "var(--primary)" },
  ];
  return (
    <div className="flex items-center gap-3.5">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: i.color }} />
          <span className="text-[10px] font-mono text-muted-foreground/75">{i.label}</span>
        </div>
      ))}
    </div>
  );
}
