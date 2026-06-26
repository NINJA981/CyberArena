import { useState, useEffect } from "react";
import { useSimulation, simStore } from "@/lib/simulation/useSimulation";
import {
  Settings,
  Shield,
  Key,
  Play,
  RotateCcw,
  AlertOctagon,
  HelpCircle,
  HardDrive,
  Cpu,
} from "lucide-react";

export function SettingsView({ onConfigureClick }: { onConfigureClick?: () => void }) {
  const sim = useSimulation();
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem("cyberarena_gemini_key") || "";
    setApiKey(key);
  }, []);

  const handleSaveKey = (val: string) => {
    setApiKey(val);
    localStorage.setItem("cyberarena_gemini_key", val);
  };

  const templates = [
    {
      id: "mern",
      name: "MERN Stack Application",
      desc: "React Frontend, Express API, MongoDB database model.",
      icon: HardDrive,
    },
    {
      id: "next-supabase",
      name: "Next.js + Supabase",
      desc: "NextJS React framework, PostgreSQL DB, serverless authentication API.",
      icon: HardDrive,
    },
    {
      id: "django-postgres",
      name: "Django + PostgreSQL",
      desc: "Python Django webserver, PostgreSQL, monolithic deployment.",
      icon: HardDrive,
    },
  ] as const;

  return (
    <div className="flex h-full w-full gap-3 p-3 pt-0 overflow-y-auto">
      <div className="flex-1 max-w-3xl mx-auto flex flex-col gap-3">
        {/* Settings Area Panel */}
        <div className="rounded-2xl border border-border bg-surface/40 p-5 flex flex-col gap-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Settings className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Simulation Settings & Config</h2>
          </div>

          {/* Section 1: Template Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">
              Active Enterprise Digital Twin Template
            </label>
            <p className="text-[11px] text-muted-foreground leading-tight mb-1">
              Select the codebase twin configuration. This updates the host hostnames, active
              services, and code vulnerability map.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {templates.map((t) => {
                const isSelected = sim.selectedTemplateId === t.id;
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => simStore.setTemplate(t.id)}
                    className={`rounded-xl border p-3.5 text-left flex flex-col gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                        : "border-border bg-surface hover:border-border-strong text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                    />
                    <div className="font-mono text-[12px] font-bold">{t.name}</div>
                    <div className="text-[10px] leading-tight text-muted-foreground font-sans">
                      {t.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Gemini API Key Config */}
          <div className="flex flex-col gap-2 border-t border-border/60 pt-4">
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-1.5">
              <Key className="h-3.5 w-3.5 text-primary" /> Gemini LLM API Key (Optional)
            </label>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Configuring your Gemini Key allows the AI Referee to dynamically query Gemini models
              to output high-fidelity, custom post-mortem security incident summaries. Key is saved
              locally in your browser.
            </p>
            <div className="flex gap-2 items-center mt-1">
              <input
                type={showKey ? "text" : "password"}
                placeholder="Enter Gemini API Key (e.g. AIzaSy...)"
                value={apiKey}
                onChange={(e) => handleSaveKey(e.target.value)}
                className="flex-1 rounded-lg border border-border bg-surface/50 py-1.75 px-3 font-mono text-[11px] placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="rounded-lg border border-border bg-surface px-3 py-1.75 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showKey ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Section 3: Speed & Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border/60 pt-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">
                Simulation Execution Control
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => simStore.reset()}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.75 text-[12px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Arena State
                </button>
                <button
                  type="button"
                  onClick={onConfigureClick}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.75 text-[12px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Open Scenario Selector
                </button>
              </div>
            </div>

            {/* Static Code Scanner Trigger */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-success" /> Static Code Scanner (SAST)
              </label>
              <p className="text-[10px] text-muted-foreground leading-tight">
                Scan workspace file structures to check for code weaknesses.
              </p>
              <button
                type="button"
                disabled={sim.isScanning}
                onClick={() => simStore.scanCodebase()}
                className="w-full rounded-lg border border-success/30 bg-success/10 py-1.75 text-[12px] text-success font-medium hover:bg-success/20 cursor-pointer disabled:opacity-50 text-center"
              >
                {sim.isScanning ? "Scanning Workspace Code..." : "Trigger Code Vulnerability Audit"}
              </button>
            </div>
          </div>
        </div>

        {/* Info warnings Box */}
        <div className="rounded-2xl border border-warning/20 bg-warning/5 p-4 flex gap-3 items-start shrink-0">
          <AlertOctagon className="h-4.5 w-4.5 text-warning shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-[11px] font-bold text-foreground uppercase tracking-wider">
              Deterministic Environment Warning
            </h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
              CyberArena simulation runs inside a deterministic rule-based emulator. Defensive
              choices (e.g. rotated credentials, active patch installations, load balancer firewall
              configurations) directly intercept and block red team agents via deterministic
              event-matching logic.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
