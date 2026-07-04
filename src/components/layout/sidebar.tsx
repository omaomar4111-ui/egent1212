"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAppStore, selectUnreadCount } from "@/store/app-store";
import { useCurrentUser } from "@/hooks/use-users";
import {
  LayoutDashboard,
  Users,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/crm", label: "CRM", icon: Users },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/manager", label: "Manager", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const notifications = useAppStore((s) => s.notifications);
  const markAsRead = useAppStore((s) => s.markAsRead);
  const unreadCount = useAppStore(selectUnreadCount);
  const { data: currentUser } = useCurrentUser();
  const [logoError, setLogoError] = useState(false);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-full flex-col border-r border-[#1a1a1a] bg-[#000000] transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-20 items-center justify-between border-b border-[#1a1a1a] px-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden">              {logoError ? (
                <Image
                  src="/premium-logo.svg"
                  alt="2D Marketing Agency"
                  width={40}
                  height={40}
                  className="rounded-lg object-contain"
                />
              ) : (
                <Image
                  src="/2d-logo.jpg"
                  alt="2D Marketing Agency"
                  width={40}
                  height={40}
                  className="rounded-lg object-cover"
                  onError={() => setLogoError(true)}
                />
              )}
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col">
              <span className="text-chrome text-sm font-bold tracking-wide">2D MARKETING</span>
              <span className="text-[10px] font-medium text-[#ef4444] tracking-[3px]">AGENCY</span>
            </div>
          )}
        </Link>
      </div>

      {/* Red accent line */}
      <div className="h-[1px] bg-gradient-to-r from-[#ef4444] via-[#ff0000] to-transparent" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-[#ff0000]/10 text-[#ff0000] shadow-[0_0_10px_rgba(255,0,0,0.1)]"
                    : "text-[#64748b] hover:bg-[#0a0a0a] hover:text-[#e2e8f0]"
                )}
              >
                <Icon className={cn(
                  "h-5 w-5 shrink-0 transition-transform duration-200",
                  isActive && "scale-110"
                )} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Bottom section */}
      <div className="border-t border-[#1a1a1a] p-3">
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger className="relative h-9 w-9 rounded-full p-0 hover:bg-[#0a0a0a]">
              <Avatar className="h-9 w-9 ring-1 ring-[#ef4444]/30">
                <AvatarFallback className="bg-[#ff0000]/10 text-[#ff0000] text-xs">
                  {currentUser
                    ? currentUser.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)
                    : "2D"}
                </AvatarFallback>
              </Avatar>
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#ff0000] text-[10px] font-medium text-white">
                  {unreadCount}
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 border-[#1a1a1a] bg-[#000000]">
              <DropdownMenuLabel className="flex items-center justify-between text-chrome">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="bg-[#ff0000]/10 text-[#ff0000] text-xs">
                    {unreadCount} new
                  </Badge>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#1a1a1a]" />
              <ScrollArea className="h-72">
                {notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className={cn(
                      "flex flex-col items-start gap-1 p-3 cursor-pointer hover:bg-[#0a0a0a]",
                      !notification.read && "bg-[#ff0000]/5"
                    )}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full shrink-0",
                          notification.type === "success" && "bg-emerald-500",
                          notification.type === "warning" && "bg-amber-500",
                          notification.type === "error" && "bg-red-500",
                          notification.type === "info" && "bg-blue-500"
                        )}
                      />
                      <span className="text-sm font-medium flex-1 text-[#e2e8f0]">{notification.title}</span>
                      {!notification.read && (
                        <span className="h-2 w-2 rounded-full bg-[#ff0000] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#64748b] pl-4">{notification.message}</p>
                  </DropdownMenuItem>
                ))}
              </ScrollArea>
            </DropdownMenuContent>
          </DropdownMenu>
          {!sidebarCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-medium text-chrome">
                {currentUser?.full_name ?? "Loading..."}
              </span>
              <span className="text-xs text-[#64748b] capitalize">
                {currentUser?.role ? currentUser.role.replace(/_/g, " ") : "—"}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export function TopBar() {
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const unreadCount = useAppStore(selectUnreadCount);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-[#1a1a1a] bg-[#000000]/95 backdrop-blur supports-[backdrop-filter]:bg-[#000000]/60 px-4 lg:px-6",
        sidebarCollapsed ? "ml-16" : "ml-64"
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        className="shrink-0 text-[#64748b] hover:text-[#ef4444] hover:bg-[#0a0a0a]"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="h-5 w-5" />
        ) : (
          <ChevronLeft className="h-5 w-5" />
        )}
      </Button>

      <div className="flex-1" />

      <div className="relative hidden md:flex items-center">
        <Search className="absolute left-3 h-4 w-4 text-[#64748b]" />
        <Input
          placeholder="Search..."
          className="w-64 pl-9 h-9 border-[#1a1a1a] bg-[#0a0a0a] text-[#e2e8f0] placeholder:text-[#64748b] focus-visible:ring-[#ff0000]/30"
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="relative h-9 w-9 rounded-full p-0 hover:bg-[#0a0a0a] flex items-center justify-center text-[#64748b] hover:text-[#ef4444] transition-colors">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#ff0000] text-[10px] font-medium text-white">
              {unreadCount}
            </span>
          )}
        </DropdownMenuTrigger>
      </DropdownMenu>
    </header>
  );
}
