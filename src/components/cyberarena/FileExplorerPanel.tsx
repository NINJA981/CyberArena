import { useMemo } from "react";
import { useSimulation, simStore } from "@/lib/simulation/useSimulation";
import { ARCH_TEMPLATES } from "@/lib/simulation/templates";
import {
  FileCode,
  FilterX,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  Play,
  Loader2,
  Sparkles,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function FileExplorerPanel() {
  const sim = useSimulation();

  const currentTemplate = useMemo(() => {
    return ARCH_TEMPLATES.find((t) => t.id === sim.selectedTemplateId) || ARCH_TEMPLATES[0];
  }, [sim.selectedTemplateId]);

  const filteredFiles = useMemo(() => {
    if (!sim.filteredNodeId) return currentTemplate.files;
    return currentTemplate.files.filter((f) => f.nodeId === sim.filteredNodeId);
  }, [currentTemplate, sim.filteredNodeId]);

  const getNodeName = (nodeId: string) => {
    const node = sim.nodes.find((n) => n.id === nodeId);
    return node ? node.hostname : nodeId;
  };

  const getSecurityScore = useMemo(() => {
    if (!sim.scanResults.length) return 0;
    const securedCount = sim.scanResults.filter((r) => r.secured).length;
    return Math.round((securedCount / sim.scanResults.length) * 100);
  }, [sim.scanResults]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/20 shadow-sm">
      {/* Code Scanner Dashboard Header */}
      <div className="border-b border-border bg-surface/40 px-4 py-3.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80 font-mono">
              SAST AGENT DASHBOARD
            </div>
            <div className="text-[14px] font-semibold text-foreground mt-0.5">
              Static Code Analyzer
            </div>
          </div>
          <Badge
            variant="outline"
            className={`font-mono text-[9px] px-2 py-0.5 rounded-full ${getSecurityScore > 75 ? "text-success border-success/30 bg-success/5" : getSecurityScore > 35 ? "text-warning border-warning/30 bg-warning/5" : "text-danger border-danger/30 bg-danger/5"}`}
          >
            Secure: {getSecurityScore}%
          </Badge>
        </div>

        <div className="mt-3 flex gap-2">
          <Button
            type="button"
            disabled={sim.isScanning}
            onClick={() => simStore.scanCodebase()}
            className="flex-1 h-8 rounded-lg bg-primary hover:bg-primary/90 text-[11px] font-medium text-primary-foreground flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {sim.isScanning ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Auditing Files...
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Audit Codebase
              </>
            )}
          </Button>
          {sim.filteredNodeId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => simStore.setFilteredNodeId(null)}
              className="h-8 rounded-lg border border-border hover:bg-surface-2 text-[11px] text-muted-foreground font-mono flex items-center justify-center gap-1 cursor-pointer"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear Filter
            </Button>
          )}
        </div>
      </div>

      {/* Node Filter Alert Bar */}
      {sim.filteredNodeId && (
        <div className="flex items-center justify-between border-b border-border/40 bg-primary/5 px-4 py-1.5 animate-in slide-in-from-top-1 duration-200">
          <span className="text-[10px] text-muted-foreground/80">
            Node Filter:{" "}
            <strong className="font-mono text-foreground font-medium">
              {getNodeName(sim.filteredNodeId)}
            </strong>
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-primary node-pulse" />
        </div>
      )}

      {/* File List */}
      <ScrollArea className="flex-1">
        {filteredFiles.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center p-4 text-center">
            <InfoIcon className="h-5 w-5 text-muted-foreground/60 mb-1" />
            <p className="text-[11px] text-muted-foreground">
              No codebase files mapped to this node.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border/20">
            {filteredFiles.map((file) => {
              const isSelected = sim.activeFile === file.path;
              const isNodeFiltered = sim.filteredNodeId === file.nodeId;
              const node = sim.nodes.find((n) => n.id === file.nodeId);
              const scan = sim.scanResults.find((r) => r.nodeId === file.nodeId);

              return (
                <li
                  key={file.path}
                  onMouseEnter={() => {
                    if (!sim.filteredNodeId) {
                      simStore.setFilteredNodeId(file.nodeId);
                    }
                  }}
                  onMouseLeave={() => {
                    if (sim.filteredNodeId === file.nodeId && !isNodeFiltered) {
                      simStore.setFilteredNodeId(null);
                    }
                  }}
                  onClick={() => simStore.setActiveFile(isSelected ? null : file.path)}
                  className={`group relative flex flex-col gap-1.5 px-4 py-3.5 transition-colors cursor-pointer select-none border-l-2 ${
                    isSelected
                      ? "bg-primary/5 border-primary"
                      : isNodeFiltered
                        ? "bg-surface-2/20 border-primary/30"
                        : "hover:bg-surface-2/45 border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCode
                        className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-primary" : "text-muted-foreground/70 group-hover:text-foreground"}`}
                      />
                      <span className="font-mono text-[11px] text-foreground/90 font-medium truncate">
                        {file.path}
                      </span>
                    </div>

                    {/* Security Status Badge */}
                    {scan ? (
                      scan.secured ? (
                        <Badge className="font-mono text-[8px] scale-90 px-1.5 py-0 rounded-full text-success border border-success/20 bg-success/5 flex items-center gap-0.5 shrink-0">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          Secure
                        </Badge>
                      ) : (
                        <Badge className="font-mono text-[8px] scale-90 px-1.5 py-0 rounded-full text-danger border border-danger/20 bg-danger/5 flex items-center gap-0.5 shrink-0">
                          <ShieldAlert className="h-2.5 w-2.5" />
                          Vulnerable
                        </Badge>
                      )
                    ) : (
                      <Badge
                        variant="outline"
                        className="font-mono text-[8px] scale-90 px-1.5 py-0 rounded-full border-border text-muted-foreground/70 shrink-0"
                      >
                        Unaudited
                      </Badge>
                    )}
                  </div>

                  <p className="text-[10px] text-muted-foreground/80 leading-relaxed">
                    {file.description}
                  </p>

                  {/* Expanded Vulnerability audit report card */}
                  {isSelected && (
                    <div className="mt-2.5 rounded-lg border border-border bg-surface-2/60 p-3 font-mono text-[9px] leading-relaxed text-muted-foreground/90 space-y-2 animate-in fade-in-40 duration-200">
                      <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                        <span className="text-[9px] font-semibold text-foreground">
                          SAST AUDIT REPORT
                        </span>
                        <span className="text-[8px] text-muted-foreground/80">
                          NODE: {node?.hostname}
                        </span>
                      </div>

                      {scan ? (
                        scan.secured ? (
                          <div className="space-y-1.5">
                            <div className="text-success flex items-center gap-1 font-semibold text-[9.5px]">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              VERIFICATION SUCCESSFUL
                            </div>
                            <div className="text-[9px] text-foreground/80">
                              The codebase file has been secured against{" "}
                              <strong>{scan.vulnerability}</strong> threats.
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="text-danger flex items-center gap-1 font-semibold text-[9.5px]">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              SECURITY THREAT IDENTIFIED
                            </div>
                            <div>
                              <span className="font-semibold text-foreground">Issue:</span>{" "}
                              {scan.vulnerability}
                            </div>
                            <div className="p-2 rounded bg-surface/80 border border-border text-foreground/90 font-mono text-[8px] overflow-x-auto whitespace-pre">
                              {scan.fileContent.slice(0, 160)}...
                            </div>
                            <div className="space-y-1.5">
                              <div className="text-foreground flex items-center gap-0.5 font-semibold text-[8px]">
                                <Sparkles className="h-3 w-3 text-warning" />
                                FIX GUIDELINE:
                              </div>
                              <div className="text-foreground/80 leading-relaxed font-sans text-[9.5px]">
                                {scan.fixGuide}
                              </div>
                            </div>
                          </div>
                        )
                      ) : (
                        <div className="text-muted-foreground/75 text-[9.5px] py-1 text-center">
                          Click "Audit Codebase" above to parse this file.
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </ScrollArea>

      <div className="border-t border-border px-4 py-3 bg-surface/20 flex items-start gap-2.5">
        <HelpCircle className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0 mt-0.5" />
        <span className="text-[9.5px] text-muted-foreground/80 leading-normal">
          Vulnerable code files leak access tokens, bypass authentication, and allow RCE breaches in
          the simulator.
        </span>
      </div>
    </div>
  );
}

function InfoIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}
