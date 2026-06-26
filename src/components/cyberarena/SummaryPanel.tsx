import { Trophy } from "lucide-react";
import { useSimulation, simStore } from "@/lib/simulation/useSimulation";

export function SummaryPanel() {
  const sim = useSimulation();
  const m = sim.metrics;
  const winnerTone =
    m.winner === "Red Team"
      ? "text-danger"
      : m.winner === "Blue Team"
        ? "text-primary"
        : "text-muted-foreground";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/20 shadow-sm">
      <div className="flex items-center justify-between border-b border-border bg-surface/40 px-4 py-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80 font-mono">
            Simulation Summary
          </div>
          <div className="text-[12px] text-muted-foreground/70 font-sans mt-0.5">
            Live scoring · referee commentary
          </div>
        </div>
        <div
          className={`flex items-center gap-1.5 text-[11px] font-mono font-medium ${winnerTone}`}
        >
          <Trophy className="h-3.5 w-3.5" />
          {m.winner}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px bg-border/40">
        <Stat label="Attack Success" value={`${m.attackPct}%`} tone="danger" bar={m.attackPct} />
        <Stat
          label="Defense Success"
          value={`${m.defensePct}%`}
          tone="primary"
          bar={m.defensePct}
        />
        <Stat label="Assets Protected" value={`${m.assetsProtected}`} />
        <Stat
          label="Nodes Lost"
          value={`${m.nodesLost}`}
          tone={m.nodesLost > 0 ? "danger" : "default"}
        />
        <Stat label="Avg Response" value={`${m.avgResponseSec}s`} />
        <Stat
          label="Resilience"
          value={`${m.crs}/100`}
          tone={m.crs >= 70 ? "success" : m.crs >= 40 ? "warning" : "danger"}
          bar={m.crs}
        />
      </div>

      <div className="flex-1 overflow-y-auto border-t border-border/40 p-4 flex flex-col gap-2 bg-surface/10">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80 font-mono">
            AI Referee
          </span>
          {sim.tSec > 0 && (
            <button
              type="button"
              onClick={() =>
                simStore.generateAIReport(
                  localStorage.getItem("cyberarena_gemini_key") || undefined,
                )
              }
              className="flex items-center gap-1 text-[10px] text-primary hover:underline font-mono cursor-pointer"
            >
              Generate AI Report
            </button>
          )}
        </div>
        <div className="mt-1.5 text-[12px] leading-relaxed text-foreground/85 whitespace-pre-wrap font-sans">
          {sim.referee}
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "default",
  bar,
}: {
  label: string;
  value: string;
  tone?: "default" | "primary" | "danger" | "success" | "warning";
  bar?: number;
}) {
  const color =
    tone === "primary"
      ? "text-primary"
      : tone === "danger"
        ? "text-danger"
        : tone === "success"
          ? "text-success"
          : tone === "warning"
            ? "text-warning"
            : "text-foreground";
  const barColor =
    tone === "primary"
      ? "var(--primary)"
      : tone === "danger"
        ? "var(--danger)"
        : tone === "success"
          ? "var(--success)"
          : tone === "warning"
            ? "var(--warning)"
            : "var(--muted-foreground)";

  return (
    <div className="bg-surface/20 px-4 py-3">
      <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground/75 font-mono">
        {label}
      </div>
      <div className={`mt-1 font-mono text-[15px] font-semibold ${color}`}>{value}</div>
      {typeof bar === "number" && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2/60">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${bar}%`, background: barColor }}
          />
        </div>
      )}
    </div>
  );
}
