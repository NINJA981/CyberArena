import { Shield, Github, FileText, Info } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 py-4 px-6 md:px-12 flex justify-between items-center bg-background border-b border-border">
      {/* Top Left: Logo */}
      <div className="flex items-center gap-3 text-foreground font-semibold tracking-tighter text-lg uppercase">
        <div className="flex items-center justify-center w-6 h-6 bg-foreground text-background">
          <Shield className="w-3.5 h-3.5 fill-current" />
        </div>
        <span>CyberArena</span>
      </div>

      {/* Top Right: Links */}
      <div className="flex items-center gap-8 text-xs font-mono uppercase tracking-widest text-muted-foreground">
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground transition-colors flex items-center gap-2"
        >
          <span>GitHub</span>
        </a>
        <Link
          to="/console"
          className="hover:text-foreground transition-colors flex items-center gap-2"
        >
          <span>Console</span>
        </Link>
        <button className="hover:text-foreground transition-colors flex items-center gap-2 hidden md:flex">
          <span>Docs</span>
        </button>
      </div>
    </nav>
  );
}
