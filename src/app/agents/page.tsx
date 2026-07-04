"use client";

import { useState } from "react";
import {
  Bot,
  BarChart3,
  MessageSquare,
  TrendingUp,
  RefreshCw,
  Sparkles,
  Activity,
  Loader2,
  Play,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAgentLogs, useAgentLogsSubscription } from "@/hooks/use-agent-logs";
import { cn } from "@/lib/utils";
import type { AgentType } from "@/types/supabase";

interface AgentConfigItem {
  label: string;
  icon: typeof Bot;
  color: string;
}

const agentTypeConfig: Record<string, AgentConfigItem> = {
  researcher: { label: "Research", icon: TrendingUp, color: "from-blue-500 to-cyan-600" },
  outreach: { label: "Outreach", icon: MessageSquare, color: "from-emerald-500 to-teal-600" },
  analyst: { label: "Analyst", icon: BarChart3, color: "from-violet-500 to-purple-600" },
  automation: { label: "Automation", icon: RefreshCw, color: "from-orange-500 to-red-600" },
};

const statusColors: Record<string, string> = {
  completed: "bg-emerald-500",
  running: "bg-blue-500",
  pending: "bg-amber-500",
  failed: "bg-red-500",
};

const performanceData = [
  { month: "Jan", tasks: 1200, success: 1100 },
  { month: "Feb", tasks: 1400, success: 1280 },
  { month: "Mar", tasks: 1600, success: 1500 },
  { month: "Apr", tasks: 1900, success: 1750 },
  { month: "May", tasks: 2100, success: 1920 },
  { month: "Jun", tasks: 2500, success: 2300 },
  { month: "Jul", tasks: 2900, success: 2680 },
];

export default function AgentsPage() {
  const [selectedType, setSelectedType] = useState<string>("all");
  const { data: allLogs = [], isLoading } = useAgentLogs({ limit: 50 });

  // Subscribe to real-time updates
  useAgentLogsSubscription();

  const filteredLogs =
    selectedType === "all"
      ? allLogs
      : allLogs.filter((l) => l.agent_type === selectedType);

  const totalTasks = allLogs.length;
  const completedTasks = allLogs.filter((l) => l.status === "completed").length;
  const runningTasks = allLogs.filter((l) => l.status === "running").length;
  const successRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Group by type for summary cards
  const logsByType = allLogs.reduce<Record<string, typeof allLogs>>((acc, log) => {
    if (!acc[log.agent_type]) acc[log.agent_type] = [];
    acc[log.agent_type].push(log);
    return acc;
  }, {});

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Agents</h1>
        <p className="text-muted-foreground mt-1">
          Monitor and manage AI agent activity across your workflows.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="transition-all hover:shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <Bot className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Object.keys(logsByType).length || 0}</p>
                <p className="text-sm text-muted-foreground">Agent Types Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-100 p-3 dark:bg-emerald-950/50">
                <Activity className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{runningTasks}</p>
                <p className="text-sm text-muted-foreground">Running Now</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-950/50">
                <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalTasks.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Executions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="transition-all hover:shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-violet-100 p-3 dark:bg-violet-950/50">
                <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{successRate}%</p>
                <p className="text-sm text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Chart */}
      <Card className="transition-all hover:shadow-md">
        <CardHeader>
          <CardTitle>Agent Performance</CardTitle>
          <CardDescription>Tasks completed over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="tasksGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs text-muted-foreground" />
                <YAxis className="text-xs text-muted-foreground" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                <Area type="monotone" dataKey="tasks" stroke="hsl(var(--chart-1))" fill="url(#tasksGradient)" strokeWidth={2} name="Total Tasks" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs */}
      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="researcher">Researcher</TabsTrigger>
            <TabsTrigger value="outreach">Outreach</TabsTrigger>
            <TabsTrigger value="analyst">Analyst</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>
          <Button>
            <Sparkles className="h-4 w-4 mr-2" />
            Deploy Agent
          </Button>
        </div>
      </Tabs>

      {/* Agent Activity Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No agent activity yet. Deploy an agent to get started.</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const config = agentTypeConfig[log.agent_type];
            const Icon = config?.icon ?? Bot;
            const color = config?.color ?? "from-gray-500 to-gray-600";
            return (
              <Card
                key={log.id}
                className="group transition-all hover:shadow-lg hover:-translate-y-0.5"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg", color)}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold capitalize">{log.agent_type}</h3>
                        <p className="text-xs text-muted-foreground">Agent</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <div className={cn("h-2.5 w-2.5 rounded-full", statusColors[log.status])} />
                      <span className="text-sm capitalize">{log.status}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {new Date(log.created_at).toLocaleDateString()}
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {log.action_taken}
                  </p>

                  {log.status === "completed" && (
                    <div className="mt-4">
                      <Progress value={100} className="h-2 [&>div]:bg-emerald-500" />
                    </div>
                  )}
                  {log.status === "running" && (
                    <div className="mt-4">
                      <Progress value={60} className="h-2 [&>div]:bg-blue-500" />
                    </div>
                  )}
                  {log.status === "pending" && (
                    <div className="mt-4">
                      <Progress value={10} className="h-2 [&>div]:bg-amber-500" />
                    </div>
                  )}
                  {log.status === "failed" && (
                    <div className="mt-4">
                      <Progress value={30} className="h-2 [&>div]:bg-red-500" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
