const comparisonData = [
  { feature: "Live Attack Simulations", traditional: "-", cyberarena: "Yes" },
  { feature: "Attack Path Visualization", traditional: "-", cyberarena: "Yes" },
  { feature: "Interactive Replay Engine", traditional: "-", cyberarena: "Yes" },
  { feature: "Dynamic Digital Twin", traditional: "-", cyberarena: "Yes" },
  { feature: "Real-Time Defense Agents", traditional: "-", cyberarena: "Yes" },
  { feature: "Static Code Analysis", traditional: "Yes", cyberarena: "Yes" },
  { feature: "CVE Listing", traditional: "Yes", cyberarena: "Yes" },
];

export function ComparisonSection() {
  return (
    <section className="py-24 px-6 md:px-12 bg-background border-b border-border">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground mb-12">
          Beyond Static Analysis.
        </h2>

        <div className="border border-border-strong bg-background">
          <div className="grid grid-cols-3 border-b border-border-strong bg-surface p-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            <div>Capability</div>
            <div>Legacy Tools</div>
            <div className="text-foreground font-bold">CyberArena</div>
          </div>

          <div className="divide-y divide-border-strong font-mono text-sm">
            {comparisonData.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-3 p-4 items-center hover:bg-surface transition-colors"
              >
                <div className="text-foreground">{item.feature}</div>
                <div className="text-muted-foreground">{item.traditional}</div>
                <div
                  className={item.cyberarena === "Yes" ? "text-primary" : "text-muted-foreground"}
                >
                  {item.cyberarena}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
