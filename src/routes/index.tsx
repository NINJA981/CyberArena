import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { InteractiveShowcaseSection } from "@/components/landing/InteractiveShowcaseSection";
import { AttackTimelineSection } from "@/components/landing/AttackTimelineSection";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { ArchitectureSection } from "@/components/landing/ArchitectureSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CyberArena | Interactive Cybersecurity Simulation" },
      {
        name: "description",
        content:
          "CyberArena analyzes your GitHub repository, builds a digital twin, and lets you watch autonomous cyber attacks and defensive responses unfold in real time.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <InteractiveShowcaseSection />
        <AttackTimelineSection />
        <ComparisonSection />
        <ArchitectureSection />
        <FinalCtaSection />
      </main>
    </div>
  );
}
