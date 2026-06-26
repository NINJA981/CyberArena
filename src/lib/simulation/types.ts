export type NodeStatus = "healthy" | "attacking" | "compromised" | "recovering";
export type Team = "red" | "blue";

export interface SimNode {
  id: string;
  hostname: string;
  os: string;
  services: string[];
  owner: string;
  tier: number; // 0..N vertical tier
  col: number; // column within tier
  risk: number; // 0..100
  health: number; // 0..100
  status: NodeStatus;
  activeProtections: string[]; // Track active security controls
}

export interface SimEdge {
  from: string;
  to: string;
}

export type AgentKind =
  | "Recon"
  | "Exploit"
  | "Persistence"
  | "Detection"
  | "Containment"
  | "Recovery";

export interface AgentEntry {
  id: string;
  t: number; // sim seconds
  team: Team;
  agent: AgentKind;
  message: string;
  targetId?: string;
}

export interface TimelineEvent {
  id: string;
  t: number;
  label: string;
  team: Team | "system";
  targetId?: string;
}

export interface ActiveEdge {
  from: string;
  to: string;
  team: Team;
  expiresAt: number;
}

export type Status = "idle" | "running" | "paused";

export interface SimState {
  status: Status;
  speed: 1 | 2 | 4;
  tSec: number; // simulation seconds elapsed
  nodes: SimNode[];
  edges: SimEdge[];
  activeEdges: ActiveEdge[];
  agentLog: AgentEntry[]; // newest first
  timeline: TimelineEvent[]; // chronological
  metrics: {
    attackPct: number;
    defensePct: number;
    assetsProtected: number;
    nodesLost: number;
    avgResponseSec: number;
    crs: number; // cyber resilience score 0..100
    threat: "Low" | "Elevated" | "High" | "Critical";
    winner: "Red Team" | "Blue Team" | "Contested";
  };
  referee: string;
  scenarioName: string;
  selectedTemplateId: "mern" | "next-supabase" | "django-postgres";
  activeFile: string | null;
  filteredNodeId: string | null;
  scanResults: ScanResult[];
  isScanning: boolean;
}

export interface ScanResult {
  nodeId: string;
  filePath: string;
  secured: boolean;
  vulnerability: string;
  fixGuide: string;
  fileContent: string;
}
