import { useSimulation } from "@/lib/simulation/useSimulation";
import type { AgentEntry } from "@/lib/simulation/types";

function fmtT(t: number) {
  const base = 9 * 3600 + 41 * 60; // 09:41:00
  const total = base + Math.floor(t);
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AgentFeed() {
  const sim = useSimulation();
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/40">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Live Agent Activity</div>
          <div className="text-[12px] text-foreground">Autonomous decisions · streaming</div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-success node-pulse" />
          <span className="font-mono text-[10px] text-muted-foreground">{sim.agentLog.length} events</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {sim.agentLog.length === 0 ? (
          <div className="flex h-full items-center justify-center px-4 text-center text-[12px] text-muted-foreground">
            Idle. Start the simulation to stream autonomous Red and Blue Team actions here.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {sim.agentLog.map((e) => (
              <AgentRow key={e.id} entry={e} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AgentRow({ entry }: { entry: AgentEntry }) {
  const isRed = entry.team === "red";
  const dot = isRed ? "bg-danger" : "bg-success";
  const chipColor = isRed
    ? "border-danger/30 bg-danger/10 text-danger"
    : "border-success/30 bg-success/10 text-success";
  return (
    <li className="flex gap-3 px-3 py-2 stream-in">
      <div className="flex flex-col items-center pt-1">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        <span className="mt-1 w-px flex-1 bg-border" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${chipColor}`}>
            {entry.agent}
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">{fmtT(entry.t)}</span>
        </div>
        <p className="mt-0.5 text-[12px] leading-snug text-foreground">{entry.message}</p>
        {entry.targetId && (
          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">→ {entry.targetId}</p>
        )}
      </div>
    </li>
  );
}
