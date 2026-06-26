import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

function BackgroundGrid() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--color-border-strong) 1px, transparent 1px),
            linear-gradient(to bottom, var(--color-border-strong) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background" />
    </div>
  );
}

export function HeroSection() {
  const [repoUrl, setRepoUrl] = useState("");
  const navigate = useNavigate();

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (repoUrl) {
      navigate({ to: "/console" });
    }
  };

  return (
    <section className="relative min-h-[90vh] flex flex-col items-start justify-center pt-24 pb-16 px-6 md:px-12 border-b border-border">
      <BackgroundGrid />

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-start">
        <div className="mb-8 border border-border-strong bg-surface px-3 py-1 text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <span className="w-2 h-2 bg-foreground" />
          System Initialization
        </div>

        <h1 className="text-6xl md:text-8xl lg:text-[100px] font-medium tracking-tighter text-foreground mb-8 leading-[0.9]">
          Simulate <br />
          <span className="text-muted-foreground">Every Vector.</span>
        </h1>

        <p className="text-lg md:text-2xl text-muted-foreground max-w-3xl mb-16 leading-tight font-light">
          CyberArena builds a rigorous digital twin of your application architecture and
          autonomously executes multi-stage cyber attacks against it. Watch it break. Then, watch it
          defend.
        </p>

        <div className="w-full max-w-2xl">
          <form
            onSubmit={handleAnalyze}
            className="flex flex-col sm:flex-row gap-0 group border border-border-strong focus-within:border-foreground transition-colors bg-surface"
          >
            <div className="flex-1 flex items-center relative">
              <span className="absolute left-4 text-muted-foreground font-mono font-bold">
                {">"}
              </span>
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="github.com/organization/repository"
                className="w-full bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/30 h-16 pl-10 pr-4 text-base font-mono"
              />
              <span className="absolute right-4 w-1.5 h-6 bg-foreground animate-pulse pointer-events-none" />
            </div>
            <button
              type="submit"
              className="h-16 px-10 bg-foreground text-background font-mono uppercase tracking-wider text-sm font-bold flex items-center gap-3 hover:bg-muted-foreground transition-colors border-l border-border-strong sm:border-none"
            >
              Analyze <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-4 flex gap-6 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="w-1 h-1 bg-muted-foreground" /> Zero config
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1 h-1 bg-muted-foreground" /> Real-time simulation
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
