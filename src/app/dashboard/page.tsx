"use client";

import {
  DollarSign,
  Users,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useDeals } from "@/hooks/use-deals";
import { useClients } from "@/hooks/use-clients";
import { useAgentLogs } from "@/hooks/use-agent-logs";
import Image from "next/image";

const revenueData = [
  { month: "Jan", revenue: 45000, expenses: 32000 },
  { month: "Feb", revenue: 52000, expenses: 34000 },
  { month: "Mar", revenue: 48000, expenses: 31000 },
  { month: "Apr", revenue: 61000, expenses: 35000 },
  { month: "May", revenue: 58000, expenses: 33000 },
  { month: "Jun", revenue: 72000, expenses: 38000 },
  { month: "Jul", revenue: 85000, expenses: 41000 },
];

const kpiCards = [
  {
    title: "Total Revenue",
    value: "$423,000",
    change: "+12.5%",
    trend: "up" as const,
    icon: DollarSign,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-950/50",
  },
  {
    title: "Active Deals",
    value: "14",
    change: "+3.2%",
    trend: "up" as const,
    icon: Target,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-950/50",
  },
  {
    title: "Active Clients",
    value: "248",
    change: "+8.1%",
    trend: "up" as const,
    icon: Users,
    color: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-100 dark:bg-violet-950/50",
  },
  {
    title: "Conversion Rate",
    value: "24.3%",
    change: "-2.1%",
    trend: "down" as const,
    icon: Activity,
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-100 dark:bg-amber-950/50",
  },
];

export default function DashboardPage() {
  const { data: deals = [], isLoading: dealsLoading } = useDeals();
  const { data: clients = [] } = useClients();
  const { data: recentAgentLogs = [] } = useAgentLogs({ limit: 5 });

  // Compute deal stage distribution from real data
  const stageCounts = deals.reduce<Record<string, number>>((acc, d) => {
    acc[d.stage] = (acc[d.stage] || 0) + 1;
    return acc;
  }, {});

  const dealStageData = [
    { name: "Lead", value: stageCounts["lead"] ?? 0, color: "#94a3b8" },
    { name: "Discovery", value: stageCounts["discovery"] ?? 0, color: "#60a5fa" },
    { name: "Proposal", value: stageCounts["proposal"] ?? 0, color: "#818cf8" },
    { name: "Negotiation", value: stageCounts["negotiation"] ?? 0, color: "#a78bfa" },
    { name: "Closed Won", value: stageCounts["closed_won"] ?? 0, color: "#34d399" },
    { name: "Closed Lost", value: stageCounts["closed_lost"] ?? 0, color: "#f87171" },
  ];

  const activeDeals = deals.filter(
    (d) => d.stage !== "closed_won" && d.stage !== "closed_lost"
  );

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Branded Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Image
              src="/premium-logo.svg"
              alt="2D Marketing Agency"
              width={160}
              height={48}
              className="h-10 w-auto"
            />
            <div className="h-6 w-px bg-[#1a1a1a]" />
            <span className="text-sm font-medium text-chrome tracking-wider">DASHBOARD</span>
          </div>
          <p className="text-[#64748b] mt-1">
            Overview of your business performance, AI agent activity, and key metrics.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-lg border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-2">
          <Sparkles className="h-4 w-4 text-[#ef4444]" />
          <span className="text-xs text-[#64748b]">50 Agents Active</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} className="border-[#1a1a1a] bg-[#0a0a0a] transition-all hover:border-[#ef4444]/30 hover:shadow-[0_0_20px_rgba(239,68,68,0.05)]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg ${kpi.bgColor} p-3`}>
                    <Icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                  <Badge
                    variant={kpi.trend === "up" ? "default" : "destructive"}
                    className="gap-1"
                  >
                    {kpi.trend === "up" ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {kpi.change}
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold text-chrome">{kpi.value}</p>
                  <p className="text-sm text-[#64748b]">{kpi.title}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#1a1a1a] bg-[#0a0a0a] transition-all hover:border-[#ef4444]/30">
          <CardHeader>
            <CardTitle className="text-chrome">Revenue Overview</CardTitle>
            <CardDescription className="text-[#64748b]">Monthly revenue vs expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64748b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#64748b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-[#1a1a1a]" />
                  <XAxis dataKey="month" className="text-xs text-[#64748b]" />
                  <YAxis className="text-xs text-[#64748b]" />
                  <Tooltip contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #1a1a1a", borderRadius: "8px" }} />
                  <Area type="monotone" dataKey="revenue" stroke="#ef4444" fill="url(#revenueGradient)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expenses" stroke="#64748b" fill="url(#expensesGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#1a1a1a] bg-[#0a0a0a] transition-all hover:border-[#ef4444]/30">
          <CardHeader>
            <CardTitle className="text-chrome">Deal Pipeline</CardTitle>
            <CardDescription className="text-[#64748b]">Deals by stage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dealStageData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-[#1a1a1a]" />
                  <XAxis dataKey="name" className="text-xs text-[#64748b]" />
                  <YAxis className="text-xs text-[#64748b]" />
                  <Tooltip contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #1a1a1a", borderRadius: "8px" }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {dealStageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#1a1a1a] bg-[#0a0a0a] transition-all hover:border-[#ef4444]/30">
          <CardHeader>
            <CardTitle className="text-chrome">Recent Activity</CardTitle>
            <CardDescription className="text-[#64748b]">Latest AI agent logs</CardDescription>
          </CardHeader>
          <CardContent>
            {dealsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-[#64748b]" />
              </div>
            ) : (
              <div className="space-y-4">
                {recentAgentLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-start gap-4">
                    <Avatar className="h-8 w-8 ring-1 ring-[#ef4444]/20">
                      <AvatarFallback className="bg-[#ff0000]/10 text-[#ff0000] text-xs">
                        {log.agent_type.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm">
                        <span className="font-medium text-[#e2e8f0] capitalize">{log.agent_type}</span>{" "}
                        <span className="text-[#64748b]">{log.action_taken}</span>
                      </p>
                      <p className="text-xs text-[#64748b]">
                        {new Date(log.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className={`h-2 w-2 rounded-full mt-2 ${
                      log.status === "completed" ? "bg-emerald-500" :
                      log.status === "running" ? "bg-blue-500" :
                      log.status === "failed" ? "bg-red-500" : "bg-amber-500"
                    }`} />
                  </div>
                ))}
                {recentAgentLogs.length === 0 && (
                  <p className="text-sm text-[#64748b] text-center py-4">
                    No recent agent activity
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#1a1a1a] bg-[#0a0a0a] transition-all hover:border-[#ef4444]/30">
          <CardHeader>
            <CardTitle className="text-chrome">Top Deals</CardTitle>
            <CardDescription className="text-[#64748b]">Highest value active opportunities</CardDescription>
          </CardHeader>
          <CardContent>
            {dealsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-[#64748b]" />
              </div>
            ) : (
              <div className="space-y-4">
                {activeDeals
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 5)
                  .map((deal) => (
                    <div key={deal.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-[#0a0a0a] transition-colors">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-[#e2e8f0]">{deal.title}</p>
                        <p className="text-xs text-[#64748b]">
                          {deal.clients?.company_name ?? "Unknown client"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-chrome">
                          ${deal.value.toLocaleString()}
                        </p>
                        <Badge variant="outline" className="text-xs border-[#1a1a1a] text-[#64748b]">
                          {deal.stage.replace(/_/g, " ")}
                        </Badge>
                      </div>
                    </div>
                  ))}
                {activeDeals.length === 0 && (
                  <p className="text-sm text-[#64748b] text-center py-4">
                    No active deals
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
