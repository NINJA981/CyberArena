import { useState, useEffect } from "react";
import { Server, Database, Lock, Globe } from "lucide-react";

type NodeState = "HEALTHY" | "ATTACKED" | "COMPROMISED" | "RECOVERING";

interface NetworkNode {
  id: string;
  name: string;
  type: string;
  icon: React.ElementType;
  x: number;
  y: number;
  services: string[];
}

const nodes: NetworkNode[] = [
  {
    id: "edge-1",
    name: "EDGE_GATEWAY",
    type: "LB_NGINX",
    icon: Globe,
    x: 20,
    y: 50,
    services: ["80/TCP", "443/TCP"],
  },
  {
    id: "auth-1",
    name: "AUTH_SERVICE",
    type: "OAUTH2",
    icon: Lock,
    x: 45,
    y: 25,
    services: ["8080/TCP"],
  },
  {
    id: "api-1",
    name: "CORE_API",
    type: "NODEJS",
    icon: Server,
    x: 55,
    y: 75,
    services: ["3000/TCP"],
  },
  {
    id: "db-1",
    name: "PRIMARY_DB",
    type: "POSTGRESQL",
    icon: Database,
    x: 80,
    y: 50,
    services: ["5432/TCP"],
  },
];

const stateColors = {
  HEALTHY: "var(--color-foreground)",
  ATTACKED: "var(--color-warning)",
  COMPROMISED: "var(--color-danger)",
  RECOVERING: "var(--color-success)",
};

export function InteractiveShowcaseSection() {
  const [nodeStates, setNodeStates] = useState<Record<string, NodeState>>({
    "edge-1": "HEALTHY",
    "auth-1": "HEALTHY",
    "api-1": "HEALTHY",
    "db-1": "HEALTHY",
  });

  const [logs, setLogs] = useState<string[]>(["> SYSTEM ONLINE"]);

  useEffect(() => {
    const addLog = (msg: string) => {
      setLogs((prev) => [...prev.slice(-4), `> ${msg}`]);
    };

    const cycleStates = () => {
      setNodeStates((prev) => {
        const next = { ...prev };
        if (next["edge-1"] === "HEALTHY") {
          next["edge-1"] = "ATTACKED";
          addLog("WARNING: ANOMALOUS TRAFFIC DETECTED AT EDGE_GATEWAY");
        } else if (next["edge-1"] === "ATTACKED") {
          next["edge-1"] = "COMPROMISED";
          next["api-1"] = "ATTACKED";
          addLog("CRITICAL: WAF BYPASS DETECTED. CORE_API UNDER ATTACK");
        } else if (next["edge-1"] === "COMPROMISED") {
          next["edge-1"] = "RECOVERING";
          if (next["api-1"] === "ATTACKED") next["api-1"] = "HEALTHY";
          addLog("INFO: ISOLATION PROTOCOL INITIATED. RECOVERING EDGE.");
        } else if (next["edge-1"] === "RECOVERING") {
          next["edge-1"] = "HEALTHY";
          addLog("INFO: SYSTEM NOMINAL");
        }
        return next;
      });
    };

    const interval = setInterval(cycleStates, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 px-6 md:px-12 bg-background border-b border-border relative">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-12">
        <div className="lg:w-1/3 flex flex-col justify-between">
          <div>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground mb-4">
              Real-Time Topology.
            </h2>
            <p className="text-xl text-muted-foreground font-light mb-8">
              A dynamically generated blueprint of your infrastructure, constantly monitored for
              breaches.
            </p>
          </div>

          <div className="bg-surface border border-border-strong p-6 font-mono text-xs">
            <div className="text-muted-foreground mb-4 border-b border-border-strong pb-2 uppercase tracking-widest">
              Live Event Log
            </div>
            <div className="flex flex-col gap-2 h-32 justify-end overflow-hidden">
              {logs.map((log, i) => (
                <div
                  key={i}
                  className={`text-foreground ${log.includes("CRITICAL") ? "text-danger" : log.includes("WARNING") ? "text-warning" : ""}`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:w-2/3 relative aspect-video bg-surface border border-border-strong overflow-hidden">
          {/* Blueprint Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:32px_32px]" />

          {/* Strict orthogonal connections */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <path
              d="M 20% 50% L 20% 25% L 45% 25%"
              stroke="var(--color-border-strong)"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M 20% 50% L 20% 75% L 55% 75%"
              stroke="var(--color-border-strong)"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M 45% 25% L 80% 25% L 80% 50%"
              stroke="var(--color-border-strong)"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M 55% 75% L 80% 75% L 80% 50%"
              stroke="var(--color-border-strong)"
              strokeWidth="1"
              fill="none"
            />
          </svg>

          {/* Nodes */}
          {nodes.map((node) => {
            const Icon = node.icon;
            const state = nodeStates[node.id];
            const color = stateColors[state];

            return (
              <div
                key={node.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 bg-background border flex items-center justify-center transition-colors duration-0 group hover:z-10"
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  width: "64px",
                  height: "64px",
                  borderColor: color,
                }}
              >
                <Icon
                  className="w-6 h-6 transition-colors duration-0"
                  style={{ color }}
                  strokeWidth={1}
                />

                {/* Data Panel on Hover */}
                <div className="hidden group-hover:block absolute top-0 left-full ml-[-1px] border border-border-strong bg-background w-48 font-mono text-[10px] uppercase p-3 z-20">
                  <div
                    className="border-b border-border-strong pb-1 mb-2 font-bold"
                    style={{ color }}
                  >
                    {node.name}
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-muted-foreground">Type:</span> <span>{node.type}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-muted-foreground">Status:</span>{" "}
                    <span style={{ color }}>{state}</span>
                  </div>
                  <div className="mt-2 text-muted-foreground">Ports:</div>
                  <div className="flex gap-1 mt-1">
                    {node.services.map((s) => (
                      <span key={s} className="bg-surface px-1 py-0.5">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
