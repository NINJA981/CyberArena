import { useMemo } from "react";
import { useSimulation, simStore } from "@/lib/simulation/useSimulation";
import {
  FileText,
  Printer,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Cpu,
  CheckCircle,
} from "lucide-react";

export function ReportsView() {
  const sim = useSimulation();
  const m = sim.metrics;

  const securityGrade = useMemo(() => {
    if (m.crs >= 90)
      return {
        grade: "A",
        color: "text-success border-success/30 bg-success/5",
        desc: "Robust Resilience",
      };
    if (m.crs >= 80)
      return {
        grade: "B",
        color: "text-success border-success/20 bg-success/5",
        desc: "Good Resilience",
      };
    if (m.crs >= 70)
      return {
        grade: "C",
        color: "text-warning border-warning/30 bg-warning/5",
        desc: "Moderate Risk",
      };
    if (m.crs >= 50)
      return {
        grade: "D",
        color: "text-warning border-warning/40 bg-warning/10",
        desc: "High Risk Vulnerabilities",
      };
    return {
      grade: "F",
      color: "text-danger border-danger/40 bg-danger/5",
      desc: "Critical Systemic Failure",
    };
  }, [m.crs]);

  const compromisedHosts = useMemo(() => {
    return sim.nodes.filter((n) => n.status === "compromised");
  }, [sim.nodes]);

  const vulnerabilityScanDetails = useMemo(() => {
    return sim.scanResults || [];
  }, [sim.scanResults]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex h-full w-full flex-col gap-3 p-3 pt-0 overflow-y-auto print:p-0 print:bg-white print:text-black">
      {/* Action Header bar (collapses on print) */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-surface/40 p-3 shrink-0 print:hidden">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold">
            Post-Simulation Security Incident Report
          </span>
        </div>
        <div className="flex items-center gap-2">
          {sim.tSec > 0 && (
            <button
              onClick={() =>
                simStore.generateAIReport(
                  localStorage.getItem("cyberarena_gemini_key") || undefined,
                )
              }
              className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-[12px] text-primary hover:bg-primary/20 cursor-pointer transition-all"
            >
              Regenerate AI Post-Mortem
            </button>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground cursor-pointer transition-all"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Main Report Document Sheet */}
      <div className="flex-1 rounded-2xl border border-border bg-surface/20 p-6 md:p-8 flex flex-col gap-6 max-w-4xl mx-auto w-full shadow-lg print:border-none print:shadow-none print:p-0">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-border/80 pb-5">
          <div>
            <h1 className="text-xl font-bold text-foreground print:text-black">
              CYBERARENA AUDIT SUMMARY
            </h1>
            <div className="text-[11px] text-muted-foreground mt-1 uppercase font-mono">
              Scenario: {sim.scenarioName} · Date: {new Date().toLocaleDateString()}
            </div>
            <div className="text-[11px] text-muted-foreground font-mono">
              Sandbox Techstack: {sim.selectedTemplateId.toUpperCase()} Twin
            </div>
          </div>
          {/* Circular Security Grade badge */}
          <div
            className={`flex flex-col items-center justify-center rounded-xl border p-3 w-32 shrink-0 ${securityGrade.color}`}
          >
            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
              Grade
            </span>
            <span className="text-3xl font-extrabold font-mono mt-0.5 leading-none">
              {securityGrade.grade}
            </span>
            <span className="text-[9px] text-center font-medium mt-1 leading-none">
              {securityGrade.desc}
            </span>
          </div>
        </div>

        {/* Executive Summary Metrics Grid */}
        <div className="grid grid-cols-3 gap-3 border border-border/50 rounded-xl bg-surface/30 p-3 print:bg-gray-100 print:text-black">
          <div className="text-center">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Resilience Score
            </div>
            <div className="text-lg font-bold font-mono text-foreground mt-0.5 print:text-black">
              {m.crs}/100
            </div>
          </div>
          <div className="text-center border-l border-border/50">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Compromises
            </div>
            <div className="text-lg font-bold font-mono text-foreground mt-0.5 print:text-black">
              {compromisedHosts.length} Hosts
            </div>
          </div>
          <div className="text-center border-l border-border/50">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Uptime Integrity
            </div>
            <div className="text-lg font-bold font-mono text-foreground mt-0.5 print:text-black">
              {Math.round(((sim.nodes.length - compromisedHosts.length) / sim.nodes.length) * 100)}%
            </div>
          </div>
        </div>

        {/* Section: AI Post-Mortem Referee Commentary */}
        <div className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-[0.14em] text-muted-foreground font-bold flex items-center gap-1.5">
            <FileText className="h-4 w-4" /> Executive AI Commentary & Timeline post-mortem
          </h2>
          <div className="rounded-xl border border-border bg-surface/40 p-4 font-sans text-[13px] leading-relaxed text-foreground whitespace-pre-wrap min-h-[120px] print:bg-white print:text-black">
            {sim.referee}
          </div>
        </div>

        {/* Section: Compromised Nodes */}
        {compromisedHosts.length > 0 ? (
          <div className="flex flex-col gap-2">
            <h2 className="text-xs uppercase tracking-[0.14em] text-danger font-bold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" /> Systems Compromised During Infiltration
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {compromisedHosts.map((node) => (
                <div
                  key={node.id}
                  className="rounded-xl border border-danger/20 bg-danger/5 p-3 flex flex-col gap-1"
                >
                  <div className="font-mono text-[12px] font-bold text-foreground print:text-black">
                    {node.hostname}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {node.os} · {node.owner}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[10px]">
                    <span className="text-danger font-mono font-semibold">Risk: {node.risk}</span>
                    <span className="text-muted-foreground">|</span>
                    <span className="text-muted-foreground">
                      Services: {node.services.join(", ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <h2 className="text-xs uppercase tracking-[0.14em] text-success font-bold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" /> Perimeter Integrity Maintained
            </h2>
            <div className="rounded-xl border border-success/10 bg-success/5 p-3 text-[12px] text-success">
              Zero sandbox nodes were compromised during the execution runtime. Security policy
              controls fully contained threat progression.
            </div>
          </div>
        )}

        {/* Section: Static Application Security Testing (SAST) Findings */}
        <div className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-[0.14em] text-muted-foreground font-bold flex items-center gap-1.5">
            <Cpu className="h-4 w-4" /> Static Application Security Code Analysis
          </h2>
          {vulnerabilityScanDetails.length === 0 ? (
            <div className="rounded-xl border border-border p-3 text-center text-[11px] text-muted-foreground">
              Run SAST scan from settings or wait for code vulnerabilities list to populate.
            </div>
          ) : (
            <div className="border border-border/80 rounded-xl overflow-hidden divide-y divide-border/60">
              {vulnerabilityScanDetails.map((scan) => (
                <div
                  key={scan.filePath}
                  className="p-3 flex items-start justify-between gap-3 text-[12px]"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-medium text-foreground print:text-black truncate">
                      {scan.filePath}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                      <span>Node: {scan.nodeId}</span>
                      <span>·</span>
                      <span className="text-danger font-mono font-medium">
                        {scan.vulnerability}
                      </span>
                    </div>
                  </div>
                  {scan.secured ? (
                    <span className="rounded bg-success/15 border border-success/20 px-2 py-0.5 text-[9px] font-bold text-success uppercase">
                      Secured
                    </span>
                  ) : (
                    <span className="rounded bg-danger/15 border border-danger/20 px-2 py-0.5 text-[9px] font-bold text-danger uppercase animate-pulse">
                      Vulnerable
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Document Footer Signature */}
        <div className="mt-8 border-t border-border pt-4 flex justify-between text-[10px] text-muted-foreground font-mono">
          <div>Report ID: SEC-INC-{(sim.tSec * 1000).toFixed(0)}</div>
          <div>CyberArena Security Engine · Certified Twin</div>
        </div>
      </div>
    </div>
  );
}
