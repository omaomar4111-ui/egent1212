import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bot,
  LineChart,
  Shield,
  Users,
  Zap,
  Layers,
  BrainCircuit,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Layers,
    title: "50-Agent Network",
    description:
      "Deploy 50 specialized AI agents across 5 production tracks for end-to-end sales automation.",
    color: "from-[#ef4444] to-[#ff0000]",
  },
  {
    icon: BrainCircuit,
    title: "Hybrid AI Engine",
    description:
      "Zero-cost local execution via Ollama with automatic Gemini cloud fallback for complex tasks.",
    color: "from-[#ef4444] to-[#dc2626]",
  },
  {
    icon: Users,
    title: "CRM Pipeline",
    description:
      "Manage contacts, track deals, and visualize your sales pipeline with AI-powered insights.",
    color: "from-[#dc2626] to-[#b91c1c]",
  },
  {
    icon: Sparkles,
    title: "Smart Outreach",
    description:
      "Multi-channel personalized outreach with intelligent timing, A/B testing, and engagement scoring.",
    color: "from-[#ff0000] to-[#ef4444]",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#000000]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#ff0000]/5 via-[#000000] to-[#ff0000]/5" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(ellipse_center,rgba(239,68,68,0.08)_0%,transparent_60%)]" />

        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-1.5 text-sm">
              <Zap className="h-4 w-4 text-[#ef4444]" />
              <span className="text-[#64748b]">AI-Powered Sales Operating System</span>
            </div>

            <div className="flex justify-center mb-8">
              <Image
                src="/premium-logo.svg"
                alt="2D Marketing Agency"
                width={320}
                height={96}
                className="h-24 w-auto"
                priority
              />
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              <span className="text-chrome">Transform Your Sales Engine</span>
              <br />
              <span className="text-[#ef4444] drop-shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                with Autonomous AI Agents
              </span>
            </h1>

            <p className="mt-6 text-lg leading-8 text-[#64748b] max-w-2xl mx-auto">
              2D Marketing Agency OS combines a powerful 50-agent AI network with intelligent CRM
              capabilities to automate lead generation, outreach, closing, and analytics — all with
              <span className="text-[#e2e8f0]"> zero API costs</span>.
            </p>

            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="h-12 px-8 text-base bg-[#ff0000] hover:bg-[#dc2626] text-white shadow-[0_0_20px_rgba(255,0,0,0.3)] hover:shadow-[0_0_30px_rgba(255,0,0,0.5)] transition-all duration-300"
                >
                  Launch Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/agents">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-8 text-base border-[#1a1a1a] text-[#e2e8f0] hover:bg-[#0a0a0a] hover:border-[#ef4444]/30"
                >
                  Explore Agents
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-chrome">
            Everything you need to scale
          </h2>
          <p className="mt-4 text-lg text-[#64748b]">
            50 specialized agents working in concert across 5 production tracks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative overflow-hidden rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] p-6 transition-all duration-300 hover:border-[#ef4444]/30 hover:shadow-[0_0_20px_rgba(239,68,68,0.1)] hover:-translate-y-1"
              >
                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${feature.color} shadow-lg`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-chrome">{feature.title}</h3>
                <p className="text-sm text-[#64748b] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-[#1a1a1a]">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#ff0000]/10 via-[#0a0a0a] to-[#000000] border border-[#1a1a1a] px-8 py-16 text-center sm:px-16">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.05)_0%,transparent_70%)]" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-chrome">
                Ready to transform your sales workflow?
              </h2>
              <p className="mt-4 text-lg text-[#64748b] max-w-xl mx-auto">
                Deploy 50 autonomous AI agents with zero API costs. Start selling smarter today.
              </p>
              <div className="mt-8 flex items-center justify-center gap-4">
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    className="h-12 px-8 text-base bg-[#ff0000] hover:bg-[#dc2626] text-white shadow-[0_0_20px_rgba(255,0,0,0.3)] hover:shadow-[0_0_30px_rgba(255,0,0,0.5)] transition-all duration-300"
                  >
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a]">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[#64748b]">
              <span className="text-chrome font-bold">2D</span>
              <span>Marketing Agency OS</span>
            </div>
            <p className="text-sm text-[#64748b]">
              &copy; {new Date().getFullYear()} 2D Marketing Agency. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
