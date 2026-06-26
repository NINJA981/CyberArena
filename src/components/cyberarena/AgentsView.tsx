import { useState, useMemo } from "react";
import { useSimulation } from "@/lib/simulation/useSimulation";
import type { AgentEntry } from "@/lib/simulation/types";
import {
  Bot,
  Shield,
  Crosshair,
  Users,
  Activity,
  CheckCircle,
  ShieldAlert,
  Cpu,
} from "lucide-react";

function fmtT(t: number) {
  const base = 9 * 3600 + 41 * 60;
  const total = base + Math.floor(t);
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AgentsView() {
  const sim = useSimulation();
  const [activeSubTab, setActiveSubTab] = useState<"all" | "red" | "blue">("all");

  const redLog = useMemo(() => sim.agentLog.filter((l) => l.team === "red"), [sim.agentLog]);
  const blueLog = useMemo(() => sim.agentLog.filter((l) => l.team === "blue"), [sim.agentLog]);

  const redPivots = useMemo(() => {
    return redLog.filter(
      (l) =>
        l.message.toLowerCase().includes("compromised") ||
        l.message.toLowerCase().includes("escalation") ||
        l.message.toLowerCase().includes("pivot"),
    ).length;
  }, [redLog]);

  const activeProtectionsCount = useMemo(() => {
    return sim.nodes.reduce((acc, n) => acc + n.activeProtections.length, 0);
  }, [sim.nodes]);

  return (
    <div className="flex h-full w-full flex-col gap-3 p-3 pt-0 overflow-hidden">
      {/* Top Banner and Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 shrink-0">
        {/* Red Team Agent Profile */}
        <div className="rounded-2xl border border-danger/25 bg-danger/5 p-4 flex gap-4 items-center">
          <div className="h-12 w-12 rounded-xl bg-danger/10 border border-danger/30 flex items-center justify-center text-danger shrink-0">
            <Crosshair className="h-6 w-6 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Red Agent: Vanguard Exploit Bot
              </h3>
              <span className="text-[10px] uppercase font-bold text-danger bg-danger/10 border border-danger/20 px-2 py-0.5 rounded-full">
                Attacker
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Objective: Compromise central DB and exfiltrate database records.
            </p>
            <div className="flex gap-4 mt-2.5 text-[11px]">
              <div>
                <span className="text-muted-foreground">Exploit Success: </span>
                <span className="font-mono font-semibold text-danger">
                  {sim.metrics.attackPct}%
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Lateral Pivots: </span>
                <span className="font-mono font-semibold text-foreground">{redPivots}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Blue Team Agent Profile */}
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 flex gap-4 items-center">
          <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
            <Shield className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Blue Agent: Sentinel Defense Guard
              </h3>
              <span className="text-[10px] uppercase font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                Defender
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Objective: Contain attack propagation and restore node health.
            </p>
            <div className="flex gap-4 mt-2.5 text-[11px]">
              <div>
                <span className="text-muted-foreground">Containment Block Rate: </span>
                <span className="font-mono font-semibold text-primary">
                  {sim.metrics.defensePct}%
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Active Defenses: </span>
                <span className="font-mono font-semibold text-foreground">
                  {activeProtectionsCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Controller & Feeds */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-border bg-surface/40 overflow-hidden">
        {/* Navigation / Switcher */}
        <div className="flex items-center justify-between border-b border-border bg-surface/30 px-3 py-2 shrink-0">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Autonomous Agent Decision Streams
            </span>
          </div>
          <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-0.5">
            {(["all", "red", "blue"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveSubTab(tab)}
                className={[
                  "rounded px-2.5 py-1 text-[11px] font-medium transition-colors uppercase tracking-wider cursor-pointer",
                  activeSubTab === tab
                    ? "bg-surface-2 text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {tab === "all" ? "All Streams" : tab === "red" ? "Red Agent" : "Blue Agent"}
              </button>
            ))}
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto">
          {sim.agentLog.length === 0 ? (
            <div className="flex h-full items-center justify-center p-4 text-center text-[12px] text-muted-foreground">
              No agent events found. Run the simulation to start streaming agent decisions.
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {sim.agentLog
                .filter((e) => {
                  if (activeSubTab === "all") return true;
                  return e.team === activeSubTab;
                })
                .map((e) => (
                  <AgentRow key={e.id} entry={e} />
                ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function AgentRow({ entry }: { entry: AgentEntry }) {
  const isRed = entry.team === "red";
  const dot = isRed
    ? "bg-danger shadow-[0_0_8px_var(--danger)]"
    : "bg-primary shadow-[0_0_8px_var(--primary)]";
  const chipColor = isRed
    ? "border-danger/30 bg-danger/10 text-danger"
    : "border-primary/30 bg-primary/10 text-primary";
  return (
    <li className="flex gap-3.5 px-4 py-3 hover:bg-surface-2/15 transition-all stream-in">
      <div className="flex flex-col items-center pt-1.5 shrink-0">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        <span className="mt-1.5 w-px flex-1 bg-border" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <span
            className={`rounded border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider font-mono ${chipColor}`}
          >
            {entry.agent}
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">{fmtT(entry.t)}</span>
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-foreground font-sans">
          {entry.message}
        </p>
        {entry.targetId && (
          <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
            <Cpu className="h-3 w-3" /> Target Node ID:{" "}
            <span className="text-foreground">{entry.targetId}</span>
          </p>
        )}
      </div>
    </li>
  );
}
