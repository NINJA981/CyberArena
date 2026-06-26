const architectureSteps = [
  { id: "01", label: "GitHub Repo" },
  { id: "02", label: "AST Analysis" },
  { id: "03", label: "Digital Twin" },
  { id: "04", label: "Sim Engine" },
  { id: "05", label: "Replay Gen" },
  { id: "06", label: "Insights" },
];

export function ArchitectureSection() {
  return (
    <section className="py-24 px-6 md:px-12 bg-background border-b border-border">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground mb-12">
          Engineered for Realism.
        </h2>

        <div className="relative py-8 bg-surface border border-border-strong px-8">
          {/* Main Pipeline Line */}
          <div className="absolute top-1/2 left-8 right-8 h-[1px] bg-border-strong -translate-y-1/2 hidden md:block" />

          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 relative z-10">
            {architectureSteps.map((step, index) => {
              return (
                <div key={step.id} className="flex flex-col items-center group">
                  <div className="w-12 h-12 bg-background border border-border-strong flex items-center justify-center mb-4 text-xs font-mono text-muted-foreground group-hover:text-foreground group-hover:border-foreground transition-colors relative">
                    {step.id}
                  </div>
                  <div className="text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
                    {step.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
