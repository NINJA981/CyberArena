import { createFileRoute } from "@tanstack/react-router";
import { AppSidebar } from "@/components/cyberarena/AppSidebar";
import { TopBar } from "@/components/cyberarena/TopBar";
import { NetworkTopology } from "@/components/cyberarena/NetworkTopology";
import { AgentFeed } from "@/components/cyberarena/AgentFeed";
import { Timeline } from "@/components/cyberarena/Timeline";
import { SummaryPanel } from "@/components/cyberarena/SummaryPanel";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CyberArena — Autonomous Cyber Simulation" },
      {
        name: "description",
        content:
          "Watch AI Red Team agents attack and Blue Team agents defend a simulated enterprise network in real time.",
      },
      { property: "og:title", content: "CyberArena — Autonomous Cyber Simulation" },
      {
        property: "og:description",
        content: "AI vs AI cyber warfare over a live enterprise network. Observe, intervene, replay.",
      },
    ],
  }),
  component: Console,
});

function Console() {
  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground">
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: "232px minmax(0, 1fr) 376px",
          gridTemplateRows: "56px minmax(0, 1fr) 168px",
        }}
      >
        {/* Sidebar spans all rows */}
        <div style={{ gridRow: "1 / span 3" }} className="min-h-0">
          <AppSidebar />
        </div>

        {/* TopBar spans center + right */}
        <div style={{ gridColumn: "2 / span 2" }} className="min-w-0">
          <TopBar />
        </div>

        {/* Center: topology */}
        <div className="min-h-0 min-w-0 p-3">
          <NetworkTopology />
        </div>

        {/* Right column splits into agents (top) and summary (bottom) */}
        <div className="flex min-h-0 min-w-0 flex-col gap-3 p-3 pl-0">
          <div className="min-h-0 flex-[3]">
            <AgentFeed />
          </div>
          <div className="min-h-0 flex-[2]">
            <SummaryPanel />
          </div>
        </div>

        {/* Timeline spans center + right at bottom */}
        <div style={{ gridColumn: "2 / span 2" }} className="min-h-0 min-w-0 p-3 pt-0">
          <Timeline />
        </div>
      </div>
    </div>
  );
}
