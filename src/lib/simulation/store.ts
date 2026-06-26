import { initialEdges, initialNodes, SCENARIO_NAME, SCRIPT_DURATION, script } from "./scenario";
import type { ActiveEdge, AgentEntry, SimNode, SimState, TimelineEvent } from "./types";
import { ARCH_TEMPLATES } from "./templates";
import { scaffoldWorkspaceFiles } from "./scaffolder";
import { scanWorkspaceFiles } from "./scanner";

type Listener = () => void;

const cloneNodes = (templateId: SimState["selectedTemplateId"] = "mern"): SimNode[] => {
  const template = ARCH_TEMPLATES.find((t) => t.id === templateId) || ARCH_TEMPLATES[0];
  return initialNodes.map((n) => {
    const override = template.nodeOverrides[n.id];
    return {
      ...n,
      hostname: override ? override.hostname : n.hostname,
      os: override ? override.os : n.os,
      services: override ? override.services : n.services,
      owner: override ? override.owner : n.owner,
      activeProtections: [],
    };
  });
};

function freshState(templateId: SimState["selectedTemplateId"] = "mern"): SimState {
  return {
    status: "idle",
    speed: 1,
    tSec: 0,
    nodes: cloneNodes(templateId),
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
    selectedTemplateId: templateId,
    activeFile: null,
    filteredNodeId: null,
    scanResults: [],
    isScanning: false,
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
  const attackPct = attackEvents.length
    ? Math.round((attackSuccess / attackEvents.length) * 100)
    : 0;
  const defensePct = defenseEvents.length
    ? Math.round((defenseSuccess / defenseEvents.length) * 100)
    : 0;
  const avgResponseSec = responseTimes.length
    ? +(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1)
    : 0;
  const threat: SimState["metrics"]["threat"] =
    crs >= 80 ? "Low" : crs >= 60 ? "Elevated" : crs >= 40 ? "High" : "Critical";
  const winner: SimState["metrics"]["winner"] =
    attackPct > defensePct + 10
      ? "Red Team"
      : defensePct > attackPct + 10
        ? "Blue Team"
        : "Contested";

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
    let isBlocked = false;
    let blockMessage = "";

    const targetId =
      ev.kind === "agent" || ev.kind === "node" || ev.kind === "timeline" ? ev.targetId : undefined;
    const team = ev.kind === "agent" || ev.kind === "timeline" ? ev.team : undefined;
    const agent = ev.kind === "agent" ? ev.agent : undefined;
    const message = ev.kind === "agent" ? ev.message : undefined;

    if (targetId) {
      const node = state.nodes.find((n) => n.id === targetId);
      const targetProtections = node?.activeProtections || [];
      const scanResult = state.scanResults.find((r) => r.nodeId === targetId);

      // 1. First priority check: Is the codebase file itself secure?
      if (team === "red" && scanResult?.secured) {
        isBlocked = true;
        blockMessage = `[Code Secured] Attack deflected by secure implementation in ${scanResult.filePath}.`;
      }
      // 2. Second priority check: Active console protections overrides
      else if (team === "red") {
        if (agent === "Exploit" || agent === "Persistence") {
          if (
            (targetId === "web1" || targetId === "api") &&
            (targetProtections.includes("Enable WAF") ||
              targetProtections.includes("Apply Security Patch"))
          ) {
            isBlocked = true;
            blockMessage = `Active WAF/Patch on ${node?.hostname} blocked exploit attempt: ${message}`;
          }
          if (
            targetId === "db1" &&
            (targetProtections.includes("Isolate Port / SSH") ||
              targetProtections.includes("Isolate Node"))
          ) {
            isBlocked = true;
            blockMessage = `Network Isolation on ${node?.hostname} blocked lateral pivot attempt.`;
          }
          if (
            targetId === "db1" &&
            message?.toLowerCase().includes("exfiltration") &&
            targetProtections.includes("Rotate Secrets")
          ) {
            isBlocked = true;
            blockMessage = `Secrets rotation on ${node?.hostname} revoked stolen tokens, blocking exfiltration.`;
          }
        } else if (agent === "Recon") {
          if (targetProtections.includes("Setup Rate Limiting")) {
            isBlocked = true;
            blockMessage = `Rate limiting on ${node?.hostname} throttled scan request.`;
          }
        }
      }
    }

    if (isBlocked) {
      const node = state.nodes.find((n) => n.id === targetId);
      const entry: AgentEntry = {
        id: `${step.t}-block-${Math.random().toString(36).slice(2, 8)}`,
        t: step.t,
        team: "blue",
        agent: "Containment",
        message: blockMessage,
        targetId: targetId,
      };
      state.agentLog = [entry, ...state.agentLog].slice(0, 80);

      const t: TimelineEvent = {
        id: `${step.t}-blocked-${targetId}-${Math.random()}`,
        t: step.t,
        label: "Attack Blocked",
        team: "blue",
        targetId: targetId,
      };
      state.timeline = [...state.timeline, t];

      state.referee = `Red Team attack against ${node?.hostname || targetId} was successfully neutralised by active Blue Team controls.`;
      defenseEvents.push({ t: step.t, success: true });
      continue;
    }

    if (ev.kind === "node" && ev.status === "compromised") {
      const node = state.nodes.find((n) => n.id === ev.targetId);
      const targetProtections = node?.activeProtections || [];
      const scanResult = state.scanResults.find((r) => r.nodeId === ev.targetId);

      if (
        scanResult?.secured ||
        targetProtections.includes("Enable WAF") ||
        targetProtections.includes("Apply Security Patch") ||
        targetProtections.includes("Isolate Node") ||
        targetProtections.includes("Rotate Secrets")
      ) {
        continue;
      }
    }

    if (ev.kind === "node" && ev.status === "attacking") {
      const node = state.nodes.find((n) => n.id === ev.targetId);
      const targetProtections = node?.activeProtections || [];
      const scanResult = state.scanResults.find((r) => r.nodeId === ev.targetId);

      if (scanResult?.secured) {
        continue;
      }

      if (targetProtections.includes("Setup Rate Limiting")) {
        state.nodes = state.nodes.map((n) => {
          if (n.id !== ev.targetId) return n;
          return {
            ...n,
            risk: Math.max(0, Math.min(100, n.risk + Math.round((ev.riskDelta ?? 0) * 0.2))),
          };
        });
        continue;
      }
    }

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
        const success =
          ev.agent === "Detection" || ev.agent === "Containment" || ev.agent === "Recovery";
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

async function fetchGeminiReport(prompt: string, customApiKey?: string) {
  const key = customApiKey || (import.meta.env.VITE_GEMINI_API_KEY as string) || "";
  if (!key) {
    return new Promise<string>((resolve) => {
      setTimeout(() => {
        resolve(`### 🛡️ CyberArena AI Incident Report

**Executive Summary:**
A structured Red Team attack ("Operation Glass Door") targeted the virtualised topology. The attack vector initiated with external port scanning, proceeded through SQL injection on the Web Application, and attempted database exfiltration. 

**Timeline Breakdown:**
*   **09:41:01 - Reconnaissance:** Scanner identified the firewall OS and load balancer configuration.
*   **09:41:11 - Exploit Phase:** Attacker executed SQL injection routing.
*   **Outcome:** ${
          state.nodes.find((n) => n.id === "db1")?.status === "compromised"
            ? "⚠️ Database exfiltration SUCCEEDED. Sensitive postgres data records were breached due to insufficient credentials rotation."
            : "✅ Attack DEFLECTED. Active Blue Team rules (WAF filters / token rotations) successfully prevented server compromise and lateral movements."
        }

**Remediation Plan:**
1. Maintain active rate limits on Nginx entrypoints to block automated recon tools.
2. Deploy WAF rules with high regex coverage on form input routes.
3. Automate database replica failover routines.`);
      }, 1000);
    });
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );
    const data = await res.json();
    return (
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Unable to extract response from Gemini API candidate."
    );
  } catch (err) {
    return "Error calling Gemini API: " + (err as Error).message;
  }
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
    state = freshState(state.selectedTemplateId);
    emit();
  },
  setSpeed(s: 1 | 2 | 4) {
    state.speed = s;
    emit();
  },
  async setTemplate(templateId: SimState["selectedTemplateId"]) {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    lastProcessedIndex = -1;
    responseTimes.length = 0;
    attackEvents.length = 0;
    defenseEvents.length = 0;
    state = freshState(templateId);
    emit();

    try {
      await scaffoldWorkspaceFiles({ data: templateId });
      await this.scanCodebase();
    } catch (err) {
      console.error("Auto-scaffolding sandbox files failed:", err);
    }
  },
  async scanCodebase() {
    state.isScanning = true;

    // Add dynamic SAST audit logs to show scanning agents at work
    const startLog: AgentEntry = {
      id: `system-${Date.now()}-sast-start`,
      t: state.tSec,
      team: "blue",
      agent: "Detection",
      message: `🔍 [SAST Agent] Commencing full security audit of local arena/${state.selectedTemplateId} workspace...`,
    };
    state.agentLog = [startLog, ...state.agentLog].slice(0, 80);
    emit();

    try {
      const results = await scanWorkspaceFiles({ data: state.selectedTemplateId });

      // Inject scan audits for vulnerable/secured files into logs to show the agent in action
      const newLogs: AgentEntry[] = [];
      results.forEach((res) => {
        const statusMsg = res.secured
          ? `🟢 [SAST Agent] Audited ${res.filePath}: SECURED (${res.vulnerability} rule satisfied).`
          : `🔴 [SAST Agent] VULNERABILITY FOUND in ${res.filePath}: ${res.vulnerability}.`;

        newLogs.push({
          id: `sast-file-${res.nodeId}-${Date.now()}-${Math.random()}`,
          t: state.tSec,
          team: res.secured ? "blue" : "red",
          agent: res.secured ? "Detection" : "Recon",
          message: statusMsg,
          targetId: res.nodeId,
        });
      });

      const finishLog: AgentEntry = {
        id: `system-${Date.now()}-sast-end`,
        t: state.tSec,
        team: "blue",
        agent: "Detection",
        message: `🏁 [SAST Agent] Security audit finished. ${results.filter((r) => r.secured).length}/${results.length} nodes verified secure.`,
      };

      state.agentLog = [finishLog, ...newLogs, ...state.agentLog].slice(0, 80);
      state.scanResults = results;

      // Adjust node risk & health scores dynamically based on scanner findings
      state.nodes = state.nodes.map((n) => {
        const scan = results.find((r) => r.nodeId === n.id);
        if (!scan) return n;

        return {
          ...n,
          risk: scan.secured ? Math.max(5, n.risk - 25) : Math.min(100, n.risk + 30),
          health: scan.secured ? 100 : 70,
          status: scan.secured
            ? "healthy"
            : n.status === "compromised"
              ? "compromised"
              : "attacking",
        };
      });
    } catch (err) {
      console.error("Scanner failed:", err);
      const errorLog: AgentEntry = {
        id: `system-${Date.now()}-sast-error`,
        t: state.tSec,
        team: "blue",
        agent: "Detection",
        message: `❌ [SAST Agent] Security audit aborted: ${(err as Error).message}`,
      };
      state.agentLog = [errorLog, ...state.agentLog].slice(0, 80);
    } finally {
      state.isScanning = false;
      recomputeMetrics();
      emit();
    }
  },
  toggleProtection(nodeId: string, protection: string) {
    state.nodes = state.nodes.map((n) => {
      if (n.id !== nodeId) return n;
      const exists = n.activeProtections.includes(protection);
      const activeProtections = exists
        ? n.activeProtections.filter((p) => p !== protection)
        : [...n.activeProtections, protection];

      // Dynamic risk adjustment based on active protections
      let baseRisk = n.risk;
      if (exists) {
        baseRisk += 15; // adding back risk
      } else {
        baseRisk = Math.max(5, baseRisk - 15); // reducing risk
      }

      return {
        ...n,
        activeProtections,
        risk: Math.min(100, baseRisk),
      };
    });
    recomputeMetrics();
    emit();
  },
  setActiveFile(filePath: string | null) {
    state.activeFile = filePath;
    emit();
  },
  setFilteredNodeId(nodeId: string | null) {
    state.filteredNodeId = nodeId;
    emit();
  },
  scrubTo(t: number) {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    lastProcessedIndex = -1;
    responseTimes.length = 0;
    attackEvents.length = 0;
    defenseEvents.length = 0;
    state = freshState(state.selectedTemplateId);
    state.status = "paused";
    state.tSec = Math.max(0, Math.min(SCRIPT_DURATION, t));
    while (
      lastProcessedIndex + 1 < script.length &&
      script[lastProcessedIndex + 1].t <= state.tSec
    ) {
      lastProcessedIndex += 1;
      applyStep(lastProcessedIndex);
    }
    recomputeMetrics();
    emit();
  },
  async generateAIReport(customApiKey?: string) {
    state.referee =
      "🤖 AI Referee is analyzing the simulation timeline and logs to construct a post-mortem security incident report...";
    emit();

    const logSummary = state.agentLog
      .slice(0, 30)
      .map((e) => `[${e.team.toUpperCase()} - ${e.agent}] ${e.message}`)
      .join("\n");
    const timelineSummary = state.timeline
      .map((e) => `t+${e.t}s: ${e.label} targeting ${e.targetId || "unknown"}`)
      .join("\n");
    const scanSummary = state.scanResults
      .map(
        (r) => `${r.filePath}: ${r.secured ? "SECURED" : "VULNERABLE (" + r.vulnerability + ")"}`,
      )
      .join("\n");

    const prompt = `You are the AI Referee for CyberArena, an autonomous security simulation engine.
Analyze the following security audit findings and active threat timeline:

WORKSPACE SECURITY STATUS:
${scanSummary}

AGENT LOGS:
${logSummary}

TIMELINE EVENTS:
${timelineSummary}

Write a professional, high-fidelity, and concise Incident Report detailing:
1. Executive Summary of the cyber battle.
2. Timeline breakdown of Red Team progression and Blue Team responses (mentioning specific workspace file paths that successfully deflected exploits).
3. Critical code vulnerabilities that remain unpatched.
4. Strategic engineering suggestions.

Format in clean markdown. Keep it concise.`;

    const report = await fetchGeminiReport(prompt, customApiKey);
    state.referee = report;
    emit();
  },
};
