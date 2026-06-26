import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useSimulation, simStore } from "@/lib/simulation/useSimulation";
import { ARCH_TEMPLATES } from "@/lib/simulation/templates";
import {
  Shield,
  ShieldAlert,
  Cpu,
  Heart,
  AlertTriangle,
  FileCode,
  CheckCircle2,
} from "lucide-react";

interface NodeControlModalProps {
  nodeId: string | null;
  onOpenChange: (open: boolean) => void;
}

interface ProtectionOption {
  name: string;
  description: string;
  impact: string;
  suitedFor: string[];
}

const PROTECTION_OPTIONS: ProtectionOption[] = [
  {
    name: "Enable WAF",
    description: "Deploys a Web Application Firewall rule to inspect incoming HTTP requests.",
    impact: "Blocks SQL Injection & Auth Bypass (prevents web server breach)",
    suitedFor: ["web1", "web2", "api"],
  },
  {
    name: "Setup Rate Limiting",
    description: "Enables connection limits to block fast-scanning automated sweeps.",
    impact: "Reduces Recon scanning threat level and risk accumulation by 80%",
    suitedFor: ["fw", "lb"],
  },
  {
    name: "Isolate Port / SSH",
    description: "Blocks external administration ports and restricts lateral access rules.",
    impact: "Disables Lateral Movement pivots to internal database networks",
    suitedFor: ["web1", "web2", "api", "auth", "intsvc"],
  },
  {
    name: "Apply Security Patch",
    description: "Applies immediate software patches to resolve detected CVE vulnerabilities.",
    impact: "Permanent reduction of node risk score and mitigates exploit triggers",
    suitedFor: ["web1", "web2", "api", "auth", "db1"],
  },
  {
    name: "Rotate Secrets",
    description: "Rotates database credentials, API keys, and IAM session tokens.",
    impact: "Blocks active database exfiltration attempts by invalidating tokens",
    suitedFor: ["auth", "db1", "db2"],
  },
];

export function NodeControlModal({ nodeId, onOpenChange }: NodeControlModalProps) {
  const sim = useSimulation();

  const node = useMemo(() => {
    if (!nodeId) return null;
    return sim.nodes.find((n) => n.id === nodeId) || null;
  }, [sim.nodes, nodeId]);

  const currentTemplate = useMemo(() => {
    return ARCH_TEMPLATES.find((t) => t.id === sim.selectedTemplateId) || ARCH_TEMPLATES[0];
  }, [sim.selectedTemplateId]);

  const mappedFiles = useMemo(() => {
    if (!nodeId) return [];
    return currentTemplate.files.filter((f) => f.nodeId === nodeId);
  }, [currentTemplate, nodeId]);

  if (!node) return null;

  const nodeStatusColor = {
    healthy: "text-success border-success/30 bg-success/10",
    attacking: "text-warning border-warning/30 bg-warning/10",
    compromised: "text-danger border-danger/40 bg-danger/15",
    recovering: "text-primary border-primary/30 bg-primary/10",
  }[node.status];

  return (
    <Dialog
      open={nodeId !== null}
      onOpenChange={(open) => {
        if (!open) onOpenChange(false);
      }}
    >
      <DialogContent className="max-w-lg border-border-strong bg-surface p-5 shadow-2xl">
        <DialogHeader className="border-b border-border/40 pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-2 text-foreground">
                <Cpu className="h-4 w-4" />
              </div>
              <DialogTitle className="font-mono text-[14px] font-bold text-foreground">
                NODE COMMAND: {node.hostname}
              </DialogTitle>
            </div>
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-mono capitalize ${nodeStatusColor}`}
            >
              {node.status}
            </span>
          </div>
          <DialogDescription className="text-[11px] text-muted-foreground font-mono mt-1">
            System OS: {node.os} · Owner: {node.owner}
          </DialogDescription>
        </DialogHeader>

        {/* Node Stats Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-border bg-surface-2/30 p-2.5 text-center">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Node Health
            </div>
            <div className="mt-1 flex items-center justify-center gap-1">
              <Heart
                className={`h-4.5 w-4.5 ${node.health > 50 ? "text-success" : node.health > 20 ? "text-warning" : "text-danger"}`}
              />
              <span className="font-mono text-sm font-semibold">{node.health}%</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-surface-2/30 p-2.5 text-center">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Risk Exposure
            </div>
            <div className="mt-1 flex items-center justify-center gap-1">
              <AlertTriangle
                className={`h-4.5 w-4.5 ${node.risk < 30 ? "text-success" : node.risk < 60 ? "text-warning" : "text-danger"}`}
              />
              <span className="font-mono text-sm font-semibold">R{node.risk}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-surface-2/30 p-2.5 text-center">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Active Controls
            </div>
            <div className="mt-1 flex items-center justify-center gap-1">
              <Shield className="h-4.5 w-4.5 text-primary" />
              <span className="font-mono text-sm font-semibold">
                {node.activeProtections.length}
              </span>
            </div>
          </div>
        </div>

        {/* Services List */}
        <div className="mt-3">
          <Label className="text-[9px] uppercase tracking-wider text-muted-foreground">
            Active Services
          </Label>
          <div className="mt-1 flex flex-wrap gap-1">
            {node.services.map((s) => (
              <Badge key={s} variant="secondary" className="font-mono text-[9px] px-1.5 py-0">
                {s}
              </Badge>
            ))}
          </div>
        </div>

        {/* Protection Controls */}
        <div className="mt-5 space-y-3">
          <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Deploy Node Protection Controls
          </Label>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {PROTECTION_OPTIONS.map((opt) => {
              const isActive = node.activeProtections.includes(opt.name);
              const isRecommended = opt.suitedFor.includes(node.id);

              return (
                <div
                  key={opt.name}
                  className={`flex items-start justify-between rounded-lg border p-2.5 transition-colors ${
                    isActive
                      ? "border-primary/45 bg-primary/5"
                      : "border-border bg-surface-2/20 hover:bg-surface-2/45"
                  }`}
                >
                  <div className="space-y-1 min-w-0 pr-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-foreground font-mono">
                        {opt.name}
                      </span>
                      {isRecommended && (
                        <Badge
                          variant="outline"
                          className="text-[8px] px-1.5 py-0 text-success border-success/30 bg-success/5 font-mono"
                        >
                          Recommended
                        </Badge>
                      )}
                    </div>
                    <p className="text-[10px] leading-snug text-muted-foreground">
                      {opt.description}
                    </p>
                    <p className="text-[9px] font-medium font-mono text-primary-foreground/80 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-primary shrink-0" />
                      Impact: {opt.impact}
                    </p>
                  </div>
                  <Switch
                    checked={isActive}
                    onCheckedChange={() => simStore.toggleProtection(node.id, opt.name)}
                    className="mt-0.5 shrink-0"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Mapped Files Summary */}
        {mappedFiles.length > 0 && (
          <div className="mt-4 border-t border-border/40 pt-3">
            <Label className="text-[9px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <FileCode className="h-3.5 w-3.5" />
              Mapped Codebase Files ({mappedFiles.length})
            </Label>
            <div className="mt-1.5 max-h-[80px] overflow-y-auto rounded-lg border border-border bg-surface-2/10 p-1.5 font-mono text-[9px] text-muted-foreground space-y-1">
              {mappedFiles.map((file) => (
                <div
                  key={file.path}
                  className="flex items-center justify-between hover:text-foreground"
                >
                  <span className="truncate pr-4">{file.path}</span>
                  <span className="text-[8px] text-muted-foreground/60">{file.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
