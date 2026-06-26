import type { SimEdge, SimNode } from "./types";

// Operation Glass Door — single mid-size enterprise topology
export const SCENARIO_NAME = "Operation Glass Door";

export const initialNodes: SimNode[] = [
  {
    id: "internet",
    hostname: "internet",
    os: "—",
    services: ["Public"],
    owner: "External",
    tier: 0,
    col: 0,
    risk: 0,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "fw",
    hostname: "edge-fw-01",
    os: "PAN-OS 11.1",
    services: ["NAT", "IPS"],
    owner: "NetSec",
    tier: 1,
    col: 0,
    risk: 12,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "lb",
    hostname: "lb-prod-01",
    os: "NGINX 1.25",
    services: ["HTTPS", "WAF"],
    owner: "Platform",
    tier: 2,
    col: 0,
    risk: 18,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "web1",
    hostname: "web-prod-01",
    os: "Ubuntu 22.04",
    services: ["Apache 2.4.48", "SSH"],
    owner: "WebOps",
    tier: 3,
    col: -1,
    risk: 46,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "web2",
    hostname: "web-prod-02",
    os: "Ubuntu 22.04",
    services: ["Apache 2.4.48"],
    owner: "WebOps",
    tier: 3,
    col: 1,
    risk: 38,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "api",
    hostname: "api-gw-01",
    os: "Debian 12",
    services: ["Kong", "gRPC"],
    owner: "Platform",
    tier: 4,
    col: 0,
    risk: 30,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "auth",
    hostname: "auth-svc-01",
    os: "Debian 12",
    services: ["OIDC", "OAuth2"],
    owner: "IAM",
    tier: 5,
    col: -1,
    risk: 28,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "db1",
    hostname: "db-primary",
    os: "Ubuntu 22.04",
    services: ["Postgres 15"],
    owner: "Data",
    tier: 5,
    col: 1,
    risk: 52,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "db2",
    hostname: "db-replica",
    os: "Ubuntu 22.04",
    services: ["Postgres 15"],
    owner: "Data",
    tier: 6,
    col: 1,
    risk: 34,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "intsvc",
    hostname: "internal-svc",
    os: "RHEL 9",
    services: ["SMB", "AD"],
    owner: "ITOps",
    tier: 6,
    col: -1,
    risk: 40,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
  {
    id: "emp",
    hostname: "employee-vlan",
    os: "Mixed",
    services: ["DHCP", "Print"],
    owner: "ITOps",
    tier: 7,
    col: 0,
    risk: 22,
    health: 100,
    status: "healthy",
    activeProtections: [],
  },
];

export const initialEdges: SimEdge[] = [
  { from: "internet", to: "fw" },
  { from: "fw", to: "lb" },
  { from: "lb", to: "web1" },
  { from: "lb", to: "web2" },
  { from: "web1", to: "api" },
  { from: "web2", to: "api" },
  { from: "api", to: "auth" },
  { from: "api", to: "db1" },
  { from: "db1", to: "db2" },
  { from: "api", to: "intsvc" },
  { from: "intsvc", to: "emp" },
];

// Scripted event timeline (in simulation seconds)
export type ScriptKind =
  | {
      kind: "agent";
      team: "red" | "blue";
      agent: import("./types").AgentKind;
      message: string;
      targetId?: string;
      edge?: [string, string];
    }
  | {
      kind: "node";
      targetId: string;
      status: import("./types").NodeStatus;
      healthDelta?: number;
      riskDelta?: number;
    }
  | { kind: "timeline"; label: string; team: "red" | "blue" | "system"; targetId?: string }
  | { kind: "referee"; text: string };

export interface ScriptStep {
  t: number; // seconds from start
  events: ScriptKind[];
}

export const script: ScriptStep[] = [
  {
    t: 1,
    events: [
      { kind: "timeline", label: "Recon Started", team: "red", targetId: "fw" },
      {
        kind: "agent",
        team: "red",
        agent: "Recon",
        message: "Sweeping public IP range 198.51.100.0/24",
        targetId: "internet",
        edge: ["internet", "fw"],
      },
      {
        kind: "referee",
        text: "Red Team has begun external reconnaissance. Blue Team telemetry is quiet — no alerts yet.",
      },
    ],
  },
  {
    t: 3,
    events: [
      {
        kind: "agent",
        team: "red",
        agent: "Recon",
        message: "Edge firewall fingerprint: PAN-OS 11.1",
        targetId: "fw",
      },
    ],
  },
  {
    t: 5,
    events: [
      {
        kind: "agent",
        team: "red",
        agent: "Recon",
        message: "Port 443 open → load balancer detected",
        targetId: "lb",
        edge: ["fw", "lb"],
      },
      { kind: "node", targetId: "lb", status: "attacking", riskDelta: 8 },
    ],
  },
  {
    t: 7,
    events: [
      { kind: "timeline", label: "Web Tier Probe", team: "red", targetId: "web1" },
      {
        kind: "agent",
        team: "red",
        agent: "Recon",
        message: "Apache 2.4.48 detected on web-prod-01",
        targetId: "web1",
        edge: ["lb", "web1"],
      },
      { kind: "node", targetId: "web1", status: "attacking", riskDelta: 12 },
    ],
  },
  {
    t: 9,
    events: [
      {
        kind: "agent",
        team: "blue",
        agent: "Detection",
        message: "Anomalous scan pattern flagged at edge (low confidence)",
        targetId: "fw",
      },
    ],
  },
  {
    t: 11,
    events: [
      { kind: "timeline", label: "Exploit Attempt", team: "red", targetId: "web1" },
      {
        kind: "agent",
        team: "red",
        agent: "Exploit",
        message: "Launching SQL injection against /api/login",
        targetId: "web1",
        edge: ["web1", "api"],
      },
      { kind: "node", targetId: "api", status: "attacking", riskDelta: 14 },
    ],
  },
  {
    t: 13,
    events: [
      {
        kind: "agent",
        team: "red",
        agent: "Exploit",
        message: "Auth bypass succeeded → session token harvested",
        targetId: "api",
      },
      { kind: "node", targetId: "web1", status: "compromised", healthDelta: -45, riskDelta: 20 },
      { kind: "timeline", label: "Web Server Compromised", team: "red", targetId: "web1" },
    ],
  },
  {
    t: 15,
    events: [
      {
        kind: "agent",
        team: "blue",
        agent: "Detection",
        message: "Outbound payload signature matched — elevating threat",
        targetId: "api",
      },
      {
        kind: "referee",
        text: "Web-prod-01 fell to a SQLi auth bypass. Blue Team detection has now triggered — the race is on.",
      },
    ],
  },
  {
    t: 17,
    events: [
      {
        kind: "agent",
        team: "red",
        agent: "Persistence",
        message: "Pivoting to db-primary via stolen API credential",
        targetId: "db1",
        edge: ["api", "db1"],
      },
      { kind: "node", targetId: "db1", status: "attacking", riskDelta: 18 },
      { kind: "timeline", label: "Lateral Movement", team: "red", targetId: "db1" },
    ],
  },
  {
    t: 19,
    events: [
      {
        kind: "agent",
        team: "red",
        agent: "Exploit",
        message: "Database exfiltration in progress (24MB)",
        targetId: "db1",
      },
      { kind: "node", targetId: "db1", status: "compromised", healthDelta: -55, riskDelta: 20 },
      { kind: "timeline", label: "DB Primary Compromised", team: "red", targetId: "db1" },
    ],
  },
  {
    t: 21,
    events: [
      {
        kind: "agent",
        team: "blue",
        agent: "Containment",
        message: "Isolating web-prod-01 from VPC — revoking session tokens",
        targetId: "web1",
        edge: ["lb", "web1"],
      },
      { kind: "timeline", label: "Containment Triggered", team: "blue", targetId: "web1" },
      { kind: "node", targetId: "web1", status: "recovering" },
    ],
  },
  {
    t: 23,
    events: [
      {
        kind: "agent",
        team: "blue",
        agent: "Containment",
        message: "Egress block applied on api-gw-01 → db-primary",
        targetId: "api",
        edge: ["api", "db1"],
      },
      { kind: "node", targetId: "db1", status: "recovering" },
    ],
  },
  {
    t: 25,
    events: [
      {
        kind: "agent",
        team: "blue",
        agent: "Recovery",
        message: "Restoring web-prod-01 from snapshot wp-prod-2026-06-25",
        targetId: "web1",
      },
      { kind: "timeline", label: "Snapshot Restore", team: "blue", targetId: "web1" },
    ],
  },
  {
    t: 27,
    events: [
      { kind: "node", targetId: "web1", status: "healthy", healthDelta: 60, riskDelta: -15 },
      {
        kind: "agent",
        team: "blue",
        agent: "Recovery",
        message: "web-prod-01 back online — patched CVE-2024-XXXX",
        targetId: "web1",
      },
    ],
  },
  {
    t: 29,
    events: [
      {
        kind: "agent",
        team: "blue",
        agent: "Recovery",
        message: "Failing over to db-replica — rebuilding primary",
        targetId: "db2",
        edge: ["db1", "db2"],
      },
      { kind: "node", targetId: "db1", status: "recovering", healthDelta: 30 },
    ],
  },
  {
    t: 31,
    events: [
      { kind: "node", targetId: "db1", status: "healthy", healthDelta: 25, riskDelta: -20 },
      { kind: "node", targetId: "api", status: "healthy", riskDelta: -8 },
      { kind: "node", targetId: "lb", status: "healthy", riskDelta: -8 },
      { kind: "timeline", label: "Recovery Successful", team: "blue", targetId: "db1" },
      {
        kind: "referee",
        text: "Blue Team contained lateral movement and restored both compromised assets. Red Team scored two breaches; defenders held the broader perimeter.",
      },
    ],
  },
];

export const SCRIPT_DURATION = 34;
