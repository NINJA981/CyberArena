import { useMemo } from "react";
import { useSimulation } from "@/lib/simulation/useSimulation";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { BarChart3, TrendingUp, ShieldCheck, Zap, AlertTriangle } from "lucide-react";

export function AnalyticsView() {
  const sim = useSimulation();
  const m = sim.metrics;

  // Generate dynamic, real-time data series based on simulation timeline
  const chartData = useMemo(() => {
    const points = [];
    // Always start at t=0
    points.push({
      sec: 0,
      time: "0s",
      crs: 92,
      compromised: 0,
      blocked: 0,
    });

    const timelineEvents = [...sim.timeline].sort((a, b) => a.t - b.t);

    let activeCompromised = 0;
    let activeBlocked = 0;
    let currentCrs = 92;

    timelineEvents.forEach((ev) => {
      if (ev.t > sim.tSec) return;

      if (
        ev.label.toLowerCase().includes("compromised") ||
        ev.label.toLowerCase().includes("exploit")
      ) {
        activeCompromised += 1;
        currentCrs = Math.max(15, currentCrs - 14);
      } else if (
        ev.label.toLowerCase().includes("block") ||
        ev.label.toLowerCase().includes("neutralised")
      ) {
        activeBlocked += 1;
        currentCrs = Math.min(100, currentCrs + 3);
      } else if (
        ev.label.toLowerCase().includes("recovery") ||
        ev.label.toLowerCase().includes("patch")
      ) {
        activeCompromised = Math.max(0, activeCompromised - 1);
        currentCrs = Math.min(100, currentCrs + 8);
      }

      points.push({
        sec: ev.t,
        time: `${Math.round(ev.t)}s`,
        crs: currentCrs,
        compromised: activeCompromised,
        blocked: activeBlocked,
      });
    });

    // Append the active state point to make it feel real-time
    if (sim.tSec > 0 && (points.length === 1 || points[points.length - 1].sec < sim.tSec)) {
      points.push({
        sec: sim.tSec,
        time: `${Math.round(sim.tSec)}s`,
        crs: m.crs,
        compromised: m.nodesLost,
        blocked: activeBlocked,
      });
    }

    return points;
  }, [sim.timeline, sim.tSec, m]);

  const activeNodesCount = sim.nodes.length;
  const compromisedCount = m.nodesLost;
  const activeProtectionsCount = sim.nodes.reduce((acc, n) => acc + n.activeProtections.length, 0);

  return (
    <div className="flex h-full w-full flex-col gap-3 p-3 pt-0 overflow-y-auto">
      {/* Metric Widgets Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <div className="rounded-2xl border border-border bg-surface/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Cyber Resilience
            </span>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <div className="mt-2 font-mono text-[22px] font-bold text-foreground leading-none">
            {m.crs}
            <span className="text-[12px] text-muted-foreground font-normal">/100</span>
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground leading-tight">
            Security posture based on vulnerability levels and node states.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Asset Integrity
            </span>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 font-mono text-[22px] font-bold text-foreground leading-none">
            {activeNodesCount - compromisedCount}
            <span className="text-[12px] text-muted-foreground font-normal">
              /{activeNodesCount} healthy
            </span>
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground leading-tight">
            Current proportion of enterprise network nodes that are not compromised.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Response Speed
            </span>
            <Zap className="h-4 w-4 text-warning" />
          </div>
          <div className="mt-2 font-mono text-[22px] font-bold text-foreground leading-none">
            {m.avgResponseSec === 0 ? "—" : `${m.avgResponseSec}s`}
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground leading-tight">
            Average time between Red Team exploits and Blue Team mitigations.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Threat Environment
            </span>
            <AlertTriangle className="h-4 w-4 text-danger animate-pulse" />
          </div>
          <div className="mt-2 font-mono text-[22px] font-bold text-foreground leading-none capitalize">
            {m.threat}
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground leading-tight">
            Assessed risk rating based on ongoing infiltration attempts.
          </p>
        </div>
      </div>

      {/* Charts Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 min-h-0">
        {/* Chart 1: Cyber Resilience Curve */}
        <div className="rounded-2xl border border-border bg-surface/40 p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
            <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-semibold">
              Cyber Resilience Trend (CRS)
            </div>
          </div>
          <div className="h-[260px] w-full mt-2 select-none">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCrs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--success)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  stroke="rgba(255,255,255,0.06)"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  stroke="rgba(255,255,255,0.06)"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    fontSize: 11,
                  }}
                  labelClassName="font-mono text-muted-foreground"
                />
                <Area
                  type="monotone"
                  dataKey="crs"
                  stroke="var(--success)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCrs)"
                  name="Resilience"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Threat Events Ingress */}
        <div className="rounded-2xl border border-border bg-surface/40 p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
            <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-semibold">
              Infiltration Events vs. Neutralisations
            </div>
          </div>
          <div className="h-[260px] w-full mt-2 select-none">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  stroke="rgba(255,255,255,0.06)"
                />
                <YAxis
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  stroke="rgba(255,255,255,0.06)"
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    fontSize: 11,
                  }}
                  labelClassName="font-mono text-muted-foreground"
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line
                  type="monotone"
                  dataKey="compromised"
                  stroke="var(--danger)"
                  strokeWidth={2}
                  dot={false}
                  name="Exploits / Compromises"
                />
                <Line
                  type="monotone"
                  dataKey="blocked"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={false}
                  name="Blocked Attacks"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
