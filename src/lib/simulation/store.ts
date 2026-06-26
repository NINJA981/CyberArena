import { initialEdges, initialNodes, SCENARIO_NAME, SCRIPT_DURATION, script } from "./scenario";
import type { ActiveEdge, AgentEntry, SimNode, SimState, TimelineEvent } from "./types";

type Listener = () => void;

const cloneNodes = (): SimNode[] => initialNodes.map((n) => ({ ...n }));

function freshState(): SimState {
  return {
    status: "idle",
    speed: 1,
    tSec: 0,
    nodes: cloneNodes(),
    edges: initialEdges,
    activeEdges: [],
    agentLog: [],
    timeline: [],
    metrics: {
      attackPct: 0,
      defensePct: 0,
      assetsProtected: initialNodes.length,
      nodesLost: 0,
      avgResponseSec: 0,
      crs: 92,
      threat: "Low",
      winner: "Contested",
    },
    referee: "Awaiting scenario start. Network is nominal — all assets reporting healthy.",
    scenarioName: SCENARIO_NAME,
  };
}

let state: SimState = freshState();
const listeners = new Set<Listener>();
let raf: number | null = null;
let lastFrame = 0;
let lastProcessedIndex = -1;
const responseTimes: number[] = [];
const attackEvents: { t: number; success: boolean }[] = [];
const defenseEvents: { t: number; success: boolean }[] = [];

function emit() {
  state = { ...state };
  listeners.forEach((l) => l());
}

function recomputeMetrics() {
  const lost = state.nodes.filter((n) => n.status === "compromised").length;
  const protectedCount = state.nodes.length - lost;
  const totalRisk = state.nodes.reduce((s, n) => s + n.risk, 0);
  const avgRisk = totalRisk / state.nodes.length;
  const crs = Math.max(0, Math.min(100, Math.round(100 - avgRisk * 0.9 - lost * 6)));
  const attackSuccess = attackEvents.filter((e) => e.success).length;
  const defenseSuccess = defenseEvents.filter((e) => e.success).length;
  const attackPct = attackEvents.length ? Math.round((attackSuccess / attackEvents.length) * 100) : 0;
  const defensePct = defenseEvents.length ? Math.round((defenseSuccess / defenseEvents.length) * 100) : 0;
  const avgResponseSec = responseTimes.length
    ? +(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1)
    : 0;
  const threat: SimState["metrics"]["threat"] =
    crs >= 80 ? "Low" : crs >= 60 ? "Elevated" : crs >= 40 ? "High" : "Critical";
  const winner: SimState["metrics"]["winner"] =
    attackPct > defensePct + 10 ? "Red Team" : defensePct > attackPct + 10 ? "Blue Team" : "Contested";

  state.metrics = {
    attackPct,
    defensePct,
    assetsProtected: protectedCount,
    nodesLost: lost,
    avgResponseSec,
    crs,
    threat,
    winner,
  };
}

function applyStep(stepIndex: number) {
  const step = script[stepIndex];
  if (!step) return;
  let lastRedT: number | null = null;
  for (const ev of step.events) {
    if (ev.kind === "agent") {
      const entry: AgentEntry = {
        id: `${step.t}-${Math.random().toString(36).slice(2, 8)}`,
        t: step.t,
        team: ev.team,
        agent: ev.agent,
        message: ev.message,
        targetId: ev.targetId,
      };
      state.agentLog = [entry, ...state.agentLog].slice(0, 80);
      if (ev.edge) {
        state.activeEdges = [
          ...state.activeEdges.filter((e) => !(e.from === ev.edge![0] && e.to === ev.edge![1])),
          { from: ev.edge[0], to: ev.edge[1], team: ev.team, expiresAt: step.t + 3 },
        ];
      }
      if (ev.team === "red") {
        const success = ev.agent === "Exploit" || ev.agent === "Persistence";
        attackEvents.push({ t: step.t, success });
        lastRedT = step.t;
      } else {
        const success = ev.agent === "Detection" || ev.agent === "Containment" || ev.agent === "Recovery";
        defenseEvents.push({ t: step.t, success });
        if (lastRedT !== null) responseTimes.push(step.t - lastRedT);
      }
    } else if (ev.kind === "node") {
      state.nodes = state.nodes.map((n) => {
        if (n.id !== ev.targetId) return n;
        return {
          ...n,
          status: ev.status,
          health: Math.max(0, Math.min(100, n.health + (ev.healthDelta ?? 0))),
          risk: Math.max(0, Math.min(100, n.risk + (ev.riskDelta ?? 0))),
        };
      });
    } else if (ev.kind === "timeline") {
      const t: TimelineEvent = {
        id: `${step.t}-${ev.label}`,
        t: step.t,
        label: ev.label,
        team: ev.team,
        targetId: ev.targetId,
      };
      state.timeline = [...state.timeline, t];
    } else if (ev.kind === "referee") {
      state.referee = ev.text;
    }
  }
}

function tick(now: number) {
  if (state.status !== "running") {
    raf = null;
    return;
  }
  const dt = (now - lastFrame) / 1000;
  lastFrame = now;
  state.tSec = Math.min(SCRIPT_DURATION, state.tSec + dt * state.speed);
  state.activeEdges = state.activeEdges.filter((e) => e.expiresAt > state.tSec);

  // Process any script steps whose t is now <= state.tSec
  while (lastProcessedIndex + 1 < script.length && script[lastProcessedIndex + 1].t <= state.tSec) {
    lastProcessedIndex += 1;
    applyStep(lastProcessedIndex);
  }
  recomputeMetrics();

  if (state.tSec >= SCRIPT_DURATION) {
    state.status = "paused";
  }
  emit();
  if (state.status === "running") raf = requestAnimationFrame(tick);
  else raf = null;
}

export const simStore = {
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot(): SimState {
    return state;
  },
  start() {
    if (state.status === "running") return;
    state.status = "running";
    lastFrame = performance.now();
    emit();
    raf = requestAnimationFrame(tick);
  },
  pause() {
    if (state.status !== "running") return;
    state.status = "paused";
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    emit();
  },
  reset() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    lastProcessedIndex = -1;
    responseTimes.length = 0;
    attackEvents.length = 0;
    defenseEvents.length = 0;
    state = freshState();
    emit();
  },
  setSpeed(s: 1 | 2 | 4) {
    state.speed = s;
    emit();
  },
};
