import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppSidebar } from "@/components/cyberarena/AppSidebar";
import { TopBar } from "@/components/cyberarena/TopBar";
import { NetworkTopology } from "@/components/cyberarena/NetworkTopology";
import { AgentFeed } from "@/components/cyberarena/AgentFeed";
import { Timeline } from "@/components/cyberarena/Timeline";
import { SummaryPanel } from "@/components/cyberarena/SummaryPanel";
import { OnboardingDialog } from "@/components/cyberarena/OnboardingDialog";
import { FileExplorerPanel } from "@/components/cyberarena/FileExplorerPanel";
import { NodeControlModal } from "@/components/cyberarena/NodeControlModal";

// Import dedicated full-screen tab views
import { NetworkView } from "@/components/cyberarena/NetworkView";
import { AgentsView } from "@/components/cyberarena/AgentsView";
import { TimelineView } from "@/components/cyberarena/TimelineView";
import { AnalyticsView } from "@/components/cyberarena/AnalyticsView";
import { ReportsView } from "@/components/cyberarena/ReportsView";
import { SettingsView } from "@/components/cyberarena/SettingsView";

export const Route = createFileRoute("/console")({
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
        content:
          "AI vs AI cyber warfare over a live enterprise network. Observe, intervene, replay.",
      },
    ],
  }),
  component: Console,
});

function Console() {
  const [onboardingOpen, setOnboardingOpen] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Simulation");

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground">
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: "232px 300px minmax(0, 1fr) 376px",
          gridTemplateRows: "56px minmax(0, 1fr) 168px",
        }}
      >
        {/* Sidebar spans all rows */}
        <div style={{ gridRow: "1 / span 3" }} className="min-h-0">
          <AppSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onConfigureClick={() => setOnboardingOpen(true)}
          />
        </div>

        {/* TopBar spans center content + right panels */}
        <div style={{ gridColumn: "2 / span 3" }} className="min-w-0">
          <TopBar onScenarioClick={() => setOnboardingOpen(true)} />
        </div>

        {activeTab === "Simulation" ? (
          <>
            {/* Left-Center Column: File Explorer Panel (spans row 2 and 3) */}
            <div
              style={{ gridColumn: "2", gridRow: "2 / span 2" }}
              className="min-h-0 p-3 pt-0 pr-1.5"
            >
              <FileExplorerPanel />
            </div>

            {/* Center: network topology graph */}
            <div
              style={{ gridColumn: "3", gridRow: "2" }}
              className="min-h-0 min-w-0 p-3 pt-0 pl-1.5 pr-1.5"
            >
              <NetworkTopology onNodeClick={setSelectedNodeId} />
            </div>

            {/* Right column splits into agents feed (top) and summary scoring (bottom) */}
            <div
              style={{ gridColumn: "4", gridRow: "2" }}
              className="flex min-h-0 min-w-0 flex-col gap-3 p-3 pt-0 pl-1.5"
            >
              <div className="min-h-0 flex-[3]">
                <AgentFeed />
              </div>
              <div className="min-h-0 flex-[2]">
                <SummaryPanel />
              </div>
            </div>

            {/* Timeline spans center + right at the bottom */}
            <div
              style={{ gridColumn: "3 / span 2", gridRow: "3" }}
              className="min-h-0 min-w-0 p-3 pt-0 pl-1.5"
            >
              <Timeline />
            </div>
          </>
        ) : (
          <div
            style={{ gridColumn: "2 / span 3", gridRow: "2 / span 2" }}
            className="min-h-0 min-w-0"
          >
            {activeTab === "Network" && <NetworkView onNodeClick={setSelectedNodeId} />}
            {activeTab === "Agents" && <AgentsView />}
            {activeTab === "Timeline" && <TimelineView />}
            {activeTab === "Analytics" && <AnalyticsView />}
            {activeTab === "Reports" && <ReportsView />}
            {activeTab === "Settings" && (
              <SettingsView onConfigureClick={() => setOnboardingOpen(true)} />
            )}
          </div>
        )}
      </div>

      {/* Onboarding Stack/Scenario Wizard */}
      <OnboardingDialog open={onboardingOpen} onOpenChange={setOnboardingOpen} />

      {/* Node Control Rules Modal */}
      <NodeControlModal nodeId={selectedNodeId} onOpenChange={() => setSelectedNodeId(null)} />
    </div>
  );
}
