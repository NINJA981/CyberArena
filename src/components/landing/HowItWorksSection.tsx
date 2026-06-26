import { Download, Search, Box, Play, Eye, RotateCcw } from "lucide-react";

const steps = [
  {
    id: "01",
    title: "Import Repository",
    description: "Connect via OAuth or paste a public repository URL.",
    icon: Download,
  },
  {
    id: "02",
    title: "Analyze Architecture",
    description: "Engine scans codebase to map dependencies and internal structure.",
    icon: Search,
  },
  {
    id: "03",
    title: "Build Digital Twin",
    description: "A virtual replica of the application network is constructed.",
    icon: Box,
  },
  {
    id: "04",
    title: "Launch Simulation",
    description: "Autonomous Red Team agents begin probing for vulnerabilities.",
    icon: Play,
  },
  {
    id: "05",
    title: "Observe Operations",
    description: "Watch Blue Team agents detect and mitigate live attacks.",
    icon: Eye,
  },
  {
    id: "06",
    title: "Replay Timeline",
    description: "Review every move in a detailed chronological playback log.",
    icon: RotateCcw,
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 px-6 md:px-12 bg-background border-b border-border">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground mb-4">
              Operational Pipeline.
            </h2>
            <p className="text-xl text-muted-foreground font-light max-w-xl">
              From static source code to a live, multi-agent cyber warfare simulation in under sixty
              seconds.
            </p>
          </div>
          <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground border border-border-strong p-2">
            Status: Active
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 bg-border-strong gap-[1px] border border-border-strong">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="bg-background p-8 flex flex-col justify-between aspect-square hover:bg-surface transition-colors group cursor-default"
              >
                <div className="flex justify-between items-start mb-12">
                  <span className="font-mono text-xl text-muted-foreground group-hover:text-foreground transition-colors">
                    {step.id}
                  </span>
                  <Icon
                    className="w-6 h-6 text-muted-foreground group-hover:text-foreground transition-colors"
                    strokeWidth={1.5}
                  />
                </div>
                <div>
                  <h3 className="text-xl font-medium text-foreground mb-3">{step.title}</h3>
                  <p className="text-muted-foreground font-light leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
