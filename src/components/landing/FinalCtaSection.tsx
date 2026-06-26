import { useNavigate } from "@tanstack/react-router";

export function FinalCtaSection() {
  const navigate = useNavigate();

  return (
    <section className="py-32 px-6 md:px-12 bg-background relative flex items-center justify-center">
      <div className="text-center w-full max-w-4xl border border-border-strong bg-surface p-16 md:p-24 flex flex-col items-center">
        <h2 className="text-4xl md:text-6xl font-medium tracking-tight text-foreground mb-12">
          Ready to deploy?
        </h2>

        <button
          onClick={() => navigate({ to: "/console" })}
          className="h-16 px-12 bg-foreground text-background font-mono uppercase tracking-widest text-sm font-bold hover:bg-background hover:text-foreground hover:border-foreground border border-transparent transition-none"
        >
          Initialize Sandbox
        </button>
      </div>
    </section>
  );
}
