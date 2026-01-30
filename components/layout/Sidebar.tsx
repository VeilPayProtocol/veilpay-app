"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FaucetCard } from "./FaucetCard";
import { NETWORK } from "@/lib/constants";
import {
  LayoutDashboard,
  Wallet,
  Building2,
  Users,
  FileText,
  Shield,
  LogOut,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    href: "/app",
    icon: LayoutDashboard,
  },
  {
    name: "Wallet",
    href: "/app/wallet",
    icon: Wallet,
  },
  {
    name: "Organization",
    href: "/app/org",
    icon: Building2,
  },
  {
    name: "Payroll",
    href: "/app/org/payroll",
    icon: FileText,
  },
  {
    name: "Members",
    href: "/app/org/members",
    icon: Users,
  },
  {
    name: "Exit",
    href: "/",
    icon: LogOut,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="size-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg text-sidebar-foreground">
            VeilPay
          </span>
        </Link>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/app" && pathname.startsWith(item.href));

          return (
            <Button
              key={item.name}
              variant={isActive ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3 h-10",
                isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
              )}
              asChild>
              <Link href={item.href}>
                <item.icon className="size-4" />
                {item.name}
              </Link>
            </Button>
          );
        })}
      </nav>

      {/* Test Faucet */}
      <div className="px-3">
        <FaucetCard />
      </div>

      {/* Bottom section */}
      <div className="p-3 mt-auto">
        <Separator className="mb-3" />
        <div className="px-3 py-3 rounded-lg bg-sidebar-accent">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-medium capitalize">
              {NETWORK}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Solana Privacy Hackathon
          </p>
        </div>
      </div>
    </aside>
  );
}
