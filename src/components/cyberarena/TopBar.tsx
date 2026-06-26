import { Pause, Play, RotateCcw } from "lucide-react";
import { simStore, useSimulation } from "@/lib/simulation/useSimulation";

const threatTone: Record<string, string> = {
  Low: "text-success border-success/30 bg-success/10",
  Elevated: "text-warning border-warning/30 bg-warning/10",
  High: "text-warning border-warning/40 bg-warning/15",
  Critical: "text-danger border-danger/40 bg-danger/15",
};

const statusLabel: Record<string, string> = {
  idle: "Idle",
  running: "Running",
  paused: "Paused",
};

export function TopBar() {
  const sim = useSimulation();
  const isRunning = sim.status === "running";

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-background/60 px-4 backdrop-blur">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Scenario</span>
          <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="text-[13px] font-medium text-foreground">{sim.scenarioName}</span>
          </div>
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => (isRunning ? simStore.pause() : simStore.start())}
            className="flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-[12px] font-medium text-primary-foreground hover:bg-primary/90"
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isRunning ? "Pause" : sim.tSec > 0 ? "Resume" : "Start Simulation"}
          </button>
          <button
            type="button"
            onClick={() => simStore.reset()}
            className="flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-0.5">
          {([1, 2, 4] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => simStore.setSpeed(s)}
              className={[
                "rounded px-2 py-1 text-[11px] font-medium transition-colors",
                sim.speed === s
                  ? "bg-surface-2 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Readout label="Cyber Resilience" value={`${sim.metrics.crs}`} suffix="/100" tone={sim.metrics.crs >= 70 ? "good" : sim.metrics.crs >= 40 ? "warn" : "bad"} />
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Threat</span>
          <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${threatTone[sim.metrics.threat]}`}>
            {sim.metrics.threat}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Status</span>
          <span className="flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground">
            <span
              className={[
                "h-1.5 w-1.5 rounded-full",
                isRunning ? "bg-success node-pulse" : sim.status === "paused" ? "bg-warning" : "bg-muted-foreground",
              ].join(" ")}
            />
            {statusLabel[sim.status]}
          </span>
        </div>
      </div>
    </header>
  );
}

function Readout({ label, value, suffix, tone }: { label: string; value: string; suffix?: string; tone: "good" | "warn" | "bad" }) {
  const color = tone === "good" ? "text-success" : tone === "warn" ? "text-warning" : "text-danger";
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      <span className={`font-mono text-[13px] font-semibold ${color}`}>{value}</span>
      {suffix && <span className="font-mono text-[11px] text-muted-foreground">{suffix}</span>}
    </div>
  );
}
