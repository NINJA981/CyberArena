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
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/20 shadow-sm">
      <div className="flex items-center justify-between border-b border-border bg-surface/40 px-4 py-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80 font-mono">
            Simulation Timeline
          </div>
          <div className="text-[12px] text-muted-foreground/70 font-sans mt-0.5">
            {sim.timeline.length} key events · t+{sim.tSec.toFixed(1)}s
          </div>
        </div>
        <div className="flex items-center gap-3.5 text-[10px] font-mono text-muted-foreground/70">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-danger" />
            Red
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Blue
          </span>
        </div>
      </div>
      <div className="relative flex-1 overflow-x-auto overflow-y-hidden">
        <div className="relative flex h-full min-w-full items-center gap-3 px-4">
          <div className="absolute left-0 right-0 top-1/2 h-px bg-border/40" />
          {sim.timeline.length === 0 && (
            <div className="relative z-10 text-[12px] text-muted-foreground/60">
              Events will populate here as the scenario unfolds.
            </div>
          )}
          {sim.timeline.map((ev) => {
            const tone =
              ev.team === "red"
                ? "border-danger/25 bg-danger/5 text-danger"
                : ev.team === "blue"
                  ? "border-primary/25 bg-primary/5 text-primary"
                  : "border-border bg-surface text-muted-foreground";
            return (
              <div key={ev.id} className="relative z-10 tick-in">
                <div
                  className={`flex min-w-[150px] flex-col rounded-lg border bg-surface/80 px-3 py-2 shadow-sm ${tone}`}
                >
                  <span className="font-mono text-[9px] opacity-75">{fmtT(ev.t)}</span>
                  <span className="text-[11.5px] font-medium text-foreground/90 mt-0.5">
                    {ev.label}
                  </span>
                  {ev.targetId && (
                    <span className="font-mono text-[9.5px] text-muted-foreground/75 mt-0.5">
                      {ev.targetId}
                    </span>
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
