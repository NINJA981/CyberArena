import {
  Activity,
  BarChart3,
  Bot,
  Clock,
  FileText,
  Network,
  Settings,
  ShieldHalf,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  icon: LucideIcon;
  active?: boolean;
}

const items: NavItem[] = [
  { label: "Simulation", icon: Activity },
  { label: "Network", icon: Network },
  { label: "Agents", icon: Bot },
  { label: "Timeline", icon: Clock },
  { label: "Analytics", icon: BarChart3 },
  { label: "Reports", icon: FileText },
  { label: "Settings", icon: Settings },
];

export function AppSidebar({
  activeTab,
  onTabChange,
  onConfigureClick,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onConfigureClick?: () => void;
}) {
  return (
    <aside className="flex h-full flex-col border-r border-border bg-surface/40">
      <div className="flex h-14 items-center gap-2.5 border-b border-border px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary">
          <ShieldHalf className="h-4 w-4" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight text-foreground">CyberArena</div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Sim Console
          </div>
        </div>
      </div>

      <nav className="flex-1 px-2 py-3">
        <div className="px-2 pb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Workspace
        </div>
        <ul className="flex flex-col gap-0.5">
          {items.map((it) => {
            const Icon = it.icon;
            const isActive = it.label.toLowerCase() === activeTab.toLowerCase();
            return (
              <li key={it.label}>
                <button
                  type="button"
                  onClick={() => {
                    onTabChange(it.label);
                    if (it.label === "Settings") onConfigureClick?.();
                  }}
                  className={[
                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors cursor-pointer",
                    isActive
                      ? "bg-primary/10 text-foreground"
                      : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">{it.label}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <div className="rounded-lg border border-border bg-surface/60 p-3">
          <div className="flex items-center gap-2 text-[11px] font-medium text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Engine Online
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
            v0.9.2 · agents healthy · scripted scenarios loaded
          </p>
        </div>
      </div>
    </aside>
  );
}
