import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ARCH_TEMPLATES, type ArchTemplate } from "@/lib/simulation/templates";
import { simStore } from "@/lib/simulation/store";
import { Shield, Brain, Layers, Cpu, Server, Key } from "lucide-react";

interface OnboardingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OnboardingDialog({ open, onOpenChange }: OnboardingDialogProps) {
  const [selectedId, setSelectedId] = useState<ArchTemplate["id"]>("mern");
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    const savedKey = localStorage.getItem("cyberarena_gemini_key") || "";
    setApiKey(savedKey);
  }, []);

  const handleLaunch = () => {
    localStorage.setItem("cyberarena_gemini_key", apiKey);
    // Explicitly set the VITE variable in process/env if needed,
    // or just let store.ts fetch it directly from localStorage
    (window as unknown as Record<string, unknown>).__cyberarena_api_key = apiKey;

    simStore.setTemplate(selectedId);
    onOpenChange(false);
  };

  const getTemplateIcon = (id: string) => {
    switch (id) {
      case "mern":
        return <Layers className="h-5 w-5 text-primary" />;
      case "next-supabase":
        return <Cpu className="h-5 w-5 text-success" />;
      case "django-postgres":
        return <Server className="h-5 w-5 text-warning" />;
      default:
        return <Shield className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getBadgeColors = (id: string) => {
    switch (id) {
      case "mern":
        return "bg-primary/10 text-primary border-primary/20";
      case "next-supabase":
        return "bg-success/10 text-success border-success/20";
      case "django-postgres":
        return "bg-warning/10 text-warning border-warning/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-border-strong bg-surface p-6 shadow-2xl">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <DialogTitle className="font-mono text-xl font-bold tracking-tight">
              CYBERARENA DEPLOYMENT WIZARD
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground">
            Configure your digital twin model, choose an architecture template, and launch the
            battlefield simulation.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Architecture Selector */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
              Select Project Architecture
            </Label>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {ARCH_TEMPLATES.map((tmpl) => {
                const isSelected = selectedId === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => setSelectedId(tmpl.id)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-md shadow-primary/5"
                        : "border-border bg-surface-2 hover:border-border-strong hover:bg-surface-2/80"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`rounded-md border p-1.5 ${getBadgeColors(tmpl.id)}`}>
                          {getTemplateIcon(tmpl.id)}
                        </span>
                        {isSelected && <span className="h-2 w-2 rounded-full bg-primary" />}
                      </div>
                      <h4 className="mt-3 font-mono text-[13px] font-semibold text-foreground">
                        {tmpl.name}
                      </h4>
                      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                        {tmpl.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gemini API Key */}
          <div className="space-y-2 rounded-xl border border-border bg-surface-2/40 p-4">
            <div className="flex items-start gap-3">
              <Key className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="space-y-1.5 flex-1">
                <Label htmlFor="gemini-key" className="text-[12px] font-semibold text-foreground">
                  Gemini API Key (Optional Hackathon Override)
                </Label>
                <Input
                  id="gemini-key"
                  type="password"
                  placeholder="Enter your GEMINI_API_KEY..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="h-8 border-border bg-surface text-xs font-mono placeholder:text-muted-foreground/50"
                />
                <p className="text-[10px] leading-snug text-muted-foreground">
                  Overrides VITE_GEMINI_API_KEY. Used for live AI Referee incident post-mortems. If
                  left empty, a static high-fidelity analysis is served.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 border-border bg-surface hover:bg-surface-2 text-xs font-medium"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleLaunch}
              className="h-9 bg-primary hover:bg-primary/95 text-xs font-semibold text-primary-foreground flex items-center gap-1.5"
            >
              <Brain className="h-4 w-4" />
              Launch Digital Twin
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
