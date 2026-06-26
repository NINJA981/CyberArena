import { useSimulation } from "@/lib/simulation/useSimulation";

function fmtT(t: number) {
  const base = 9 * 3600 + 41 * 60;
  const total = base + Math.floor(t);
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function Timeline() {
  const sim = useSimulation();
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/40">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Simulation Timeline</div>
          <div className="text-[12px] text-foreground">{sim.timeline.length} key events · t+{sim.tSec.toFixed(1)}s</div>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-danger" />Red</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Blue</span>
        </div>
      </div>
      <div className="relative flex-1 overflow-x-auto overflow-y-hidden">
        <div className="relative flex h-full min-w-full items-center gap-2 px-4">
          <div className="absolute left-0 right-0 top-1/2 h-px bg-border" />
          {sim.timeline.length === 0 && (
            <div className="relative z-10 text-[12px] text-muted-foreground">
              Events will populate here as the scenario unfolds.
            </div>
          )}
          {sim.timeline.map((ev) => {
            const tone =
              ev.team === "red"
                ? "border-danger/30 bg-danger/10 text-danger"
                : ev.team === "blue"
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-surface text-muted-foreground";
            return (
              <div key={ev.id} className="relative z-10 tick-in">
                <div className={`flex min-w-[150px] flex-col rounded-lg border bg-surface px-2.5 py-1.5 ${tone}`}>
                  <span className="font-mono text-[10px] opacity-80">{fmtT(ev.t)}</span>
                  <span className="text-[12px] font-medium text-foreground">{ev.label}</span>
                  {ev.targetId && (
                    <span className="font-mono text-[10px] text-muted-foreground">{ev.targetId}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
