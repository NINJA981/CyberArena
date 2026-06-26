import { useState, useMemo } from "react";
import { useSimulation, simStore } from "@/lib/simulation/useSimulation";
import { SCRIPT_DURATION } from "@/lib/simulation/scenario";
import {
  Play,
  Pause,
  RotateCcw,
  Search,
  Download,
  Clock,
  Sliders,
  FileText,
  CheckCircle2,
} from "lucide-react";

function fmtT(t: number) {
  const base = 9 * 3600 + 41 * 60;
  const total = base + Math.floor(t);
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TimelineView() {
  const sim = useSimulation();
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState<"milestones" | "raw">("milestones");
  const [teamFilter, setTeamFilter] = useState<"all" | "red" | "blue" | "system">("all");

  const isRunning = sim.status === "running";

  const filteredTimeline = useMemo(() => {
    return sim.timeline.filter((ev) => {
      const matchesSearch =
        ev.label.toLowerCase().includes(search.toLowerCase()) ||
        (ev.targetId && ev.targetId.toLowerCase().includes(search.toLowerCase()));

      const matchesTeam = teamFilter === "all" || ev.team === teamFilter;

      return matchesSearch && matchesTeam;
    });
  }, [sim.timeline, search, teamFilter]);

  const filteredRawLogs = useMemo(() => {
    return sim.agentLog.filter((l) => {
      const matchesSearch =
        l.message.toLowerCase().includes(search.toLowerCase()) ||
        l.agent.toLowerCase().includes(search.toLowerCase()) ||
        (l.targetId && l.targetId.toLowerCase().includes(search.toLowerCase()));

      const matchesTeam = teamFilter === "all" || l.team === teamFilter;

      return matchesSearch && matchesTeam;
    });
  }, [sim.agentLog, search, teamFilter]);

  const exportDataUri = useMemo(() => {
    const data = {
      scenario: sim.scenarioName,
      template: sim.selectedTemplateId,
      metrics: sim.metrics,
      timeline: sim.timeline,
      rawLogs: sim.agentLog,
    };
    return `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
  }, [sim.timeline, sim.agentLog, sim.metrics, sim.scenarioName, sim.selectedTemplateId]);

  return (
    <div className="flex h-full w-full flex-col gap-3 p-3 pt-0 overflow-hidden">
      {/* Interactive Replay / Scrubbing Bar */}
      <div className="rounded-2xl border border-border bg-surface/40 p-4 flex flex-col md:flex-row gap-4 items-center justify-between shrink-0">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => (isRunning ? simStore.pause() : simStore.start())}
            className="h-9 w-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 shrink-0 cursor-pointer"
          >
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => simStore.reset()}
            className="h-9 w-9 rounded-lg border border-border bg-surface flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <div className="leading-tight shrink-0">
            <div className="font-mono text-[13px] font-bold text-foreground">
              t+{sim.tSec.toFixed(1)}s / {SCRIPT_DURATION}s
            </div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
              Time Scrub State
            </div>
          </div>
        </div>

        {/* Range Slider Track */}
        <div className="flex-1 w-full flex items-center gap-3">
          <span className="font-mono text-[10px] text-muted-foreground">0.0s</span>
          <input
            type="range"
            min={0}
            max={SCRIPT_DURATION}
            step={0.1}
            value={sim.tSec}
            onChange={(e) => simStore.scrubTo(parseFloat(e.target.value))}
            className="flex-1 h-1.5 rounded-full bg-surface-2 accent-primary appearance-none cursor-pointer focus:outline-none"
          />
          <span className="font-mono text-[10px] text-muted-foreground">{SCRIPT_DURATION}.0s</span>
        </div>

        {/* Download Log Action */}
        <a
          href={exportDataUri}
          download={`cyberarena_sim_log_${sim.scenarioName.toLowerCase().replace(/\s+/g, "_")}.json`}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.75 text-[12px] text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
        >
          <Download className="h-4 w-4" />
          Export JSON
        </a>
      </div>

      {/* Main Timeline Workspace */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-border bg-surface/40 overflow-hidden">
        {/* Filter Headers */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between border-b border-border bg-surface/30 px-3 py-2 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-border bg-surface p-0.5">
              <button
                onClick={() => setActiveType("milestones")}
                className={`flex items-center gap-1 px-3 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                  activeType === "milestones"
                    ? "bg-surface-2 text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                Milestones ({sim.timeline.length})
              </button>
              <button
                onClick={() => setActiveType("raw")}
                className={`flex items-center gap-1 px-3 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                  activeType === "raw"
                    ? "bg-surface-2 text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileText className="h-3 w-3" />
                Raw Logs ({sim.agentLog.length})
              </button>
            </div>

            <div className="h-4 w-px bg-border hidden sm:block" />

            {/* Team filter selector */}
            <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-0.5">
              {(["all", "red", "blue", "system"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTeamFilter(t)}
                  className={`rounded px-2 py-0.5 text-[10px] font-medium transition-colors uppercase tracking-wider cursor-pointer ${
                    teamFilter === t
                      ? "bg-surface-2 text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search audit trail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface/50 py-1 pl-8 pr-3 font-sans text-[11px] placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
            />
          </div>
        </div>

        {/* Audit Logs Content area */}
        <div className="flex-1 overflow-y-auto">
          {activeType === "milestones" ? (
            filteredTimeline.length === 0 ? (
              <div className="flex h-full items-center justify-center p-4 text-center text-[12px] text-muted-foreground">
                No milestone events match filters.
              </div>
            ) : (
              <div className="p-4 flex flex-col gap-3 max-w-3xl mx-auto">
                {filteredTimeline.map((ev) => {
                  const isRed = ev.team === "red";
                  const isBlue = ev.team === "blue";
                  const borderTone = isRed
                    ? "border-danger/25 bg-danger/5 text-danger"
                    : isBlue
                      ? "border-primary/25 bg-primary/5 text-primary"
                      : "border-border/60 bg-surface/50 text-muted-foreground";

                  return (
                    <div
                      key={ev.id}
                      className={`flex gap-4 rounded-xl border p-3 items-start transition-all ${borderTone} stream-in`}
                    >
                      <div className="font-mono text-[11px] font-semibold tracking-tight text-muted-foreground pt-0.5">
                        {fmtT(ev.t)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold text-foreground">{ev.label}</div>
                        {ev.targetId && (
                          <div className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                            Target Node: <span className="text-foreground">{ev.targetId}</span>
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.2 rounded border border-current font-mono">
                        {ev.team}
                      </span>
                    </div>
                  );
                })}
              </div>
            )
          ) : filteredRawLogs.length === 0 ? (
            <div className="flex h-full items-center justify-center p-4 text-center text-[12px] text-muted-foreground">
              No audit logs match filters.
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {filteredRawLogs.map((l) => {
                const isRed = l.team === "red";
                const dot = isRed ? "bg-danger" : "bg-primary";
                const chipColor = isRed
                  ? "border-danger/30 bg-danger/10 text-danger"
                  : "border-primary/30 bg-primary/10 text-primary";
                return (
                  <li
                    key={l.id}
                    className="flex gap-3 px-4 py-2 hover:bg-surface-2/10 transition-colors stream-in"
                  >
                    <div className="flex flex-col items-center pt-1.5 shrink-0">
                      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                      <span className="mt-1 w-px flex-1 bg-border" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded border px-1.5 py-0.1 text-[9px] font-semibold uppercase tracking-wider font-mono ${chipColor}`}
                        >
                          {l.agent}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {fmtT(l.t)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-foreground">{l.message}</p>
                      {l.targetId && (
                        <p className="mt-0.5 font-mono text-[9px] text-muted-foreground">
                          → Node: {l.targetId}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
