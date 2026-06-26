import { useState } from "react";
import { NetworkTopology } from "./NetworkTopology";
import { useSimulation } from "@/lib/simulation/useSimulation";
import type { SimNode } from "@/lib/simulation/types";
import { Search, ShieldCheck, HardDrive } from "lucide-react";

const statusColor: Record<SimNode["status"], string> = {
  healthy: "text-success bg-success/10 border-success/20",
  attacking: "text-warning bg-warning/10 border-warning/20",
  compromised: "text-danger bg-danger/10 border-danger/20",
  recovering: "text-primary bg-primary/10 border-primary/20",
};

const statusLabel: Record<SimNode["status"], string> = {
  healthy: "Healthy",
  attacking: "Under Attack",
  compromised: "Compromised",
  recovering: "Recovering",
};

export function NetworkView({ onNodeClick }: { onNodeClick?: (nodeId: string) => void }) {
  const sim = useSimulation();
  const [search, setSearch] = useState("");

  const filteredNodes = sim.nodes.filter(
    (n) =>
      n.hostname.toLowerCase().includes(search.toLowerCase()) ||
      n.os.toLowerCase().includes(search.toLowerCase()) ||
      n.services.some((s) => s.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="flex h-full w-full gap-3 p-3 pt-0">
      {/* Topology Graph takes most of the screen */}
      <div className="flex-1 min-w-0 h-full">
        <NetworkTopology onNodeClick={onNodeClick} />
      </div>

      {/* Right Asset & Protection Inspector Sidebar */}
      <div className="w-[376px] flex flex-col h-full rounded-2xl border border-border bg-surface/40 overflow-hidden shrink-0">
        <div className="border-b border-border p-3 flex flex-col gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Asset Directory
            </div>
            <div className="text-[12px] text-foreground">
              {sim.nodes.length} total hosts ·{" "}
              {sim.nodes.filter((n) => n.status === "compromised").length} compromised
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search hostname, OS, services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface/50 py-1.5 pl-8 pr-3 font-sans text-[12px] placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border/60">
          {filteredNodes.length === 0 ? (
            <div className="p-4 text-center text-[12px] text-muted-foreground">
              No matching assets found
            </div>
          ) : (
            filteredNodes.map((n) => {
              const activeProtections = n.activeProtections;
              return (
                <div
                  key={n.id}
                  onClick={() => onNodeClick?.(n.id)}
                  className="p-3 hover:bg-surface-2/45 transition-colors cursor-pointer flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-mono text-[13px] font-semibold text-foreground flex items-center gap-1.5">
                        {n.hostname}
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <HardDrive className="h-3 w-3" />
                        {n.os} · {n.owner}
                      </div>
                    </div>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${statusColor[n.status]}`}
                    >
                      {statusLabel[n.status]}
                    </span>
                  </div>

                  {/* Services Row */}
                  <div className="flex flex-wrap gap-1">
                    {n.services.map((s) => (
                      <span
                        key={s}
                        className="rounded border border-border/80 bg-surface/80 px-1 py-0.2 font-mono text-[9px] text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Risk / Health meters */}
                  <div className="grid grid-cols-2 gap-3 text-[10px] py-0.5">
                    <div>
                      <div className="flex justify-between text-muted-foreground mb-0.5">
                        <span>Risk Score</span>
                        <span className="font-mono">{n.risk}</span>
                      </div>
                      <div className="h-1 rounded-full bg-surface-2 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${n.risk}%`,
                            background:
                              n.risk >= 60
                                ? "var(--danger)"
                                : n.risk >= 35
                                  ? "var(--warning)"
                                  : "var(--success)",
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-muted-foreground mb-0.5">
                        <span>Health</span>
                        <span className="font-mono">{n.health}%</span>
                      </div>
                      <div className="h-1 rounded-full bg-surface-2 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${n.health}%`,
                            background: "var(--success)",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Protections list */}
                  {activeProtections.length > 0 && (
                    <div className="mt-1 flex flex-col gap-1 rounded-md border border-primary/20 bg-primary/5 p-1.5">
                      <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider font-semibold text-primary">
                        <ShieldCheck className="h-3 w-3" />
                        Active Defenses ({activeProtections.length})
                      </div>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {activeProtections.map((p) => (
                          <span
                            key={p}
                            className="rounded bg-primary/10 text-[9px] px-1 py-0.2 border border-primary/15 font-sans text-primary font-medium"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
