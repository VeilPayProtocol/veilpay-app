"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Wallet,
  Building2,
  Users,
  FileText,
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
    href: "/app/members",
    icon: Users,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-white border-r border-primary/10">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6 border-b border-primary/10">
        <div className="w-8 h-8 rounded-lg bg-[#036678] flex items-center justify-center">
          <span className="text-white font-bold text-sm">V</span>
        </div>
        <span className="font-semibold text-lg text-primary">VeilPay</span>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/app" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[#036678]/10 text-[#036678]"
                  : "text-primary/60 hover:bg-primary/5 hover:text-primary"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-primary/10">
        <div className="px-4 py-3 rounded-xl bg-[#036678]/5">
          <p className="text-xs font-medium text-[#036678]">Devnet</p>
          <p className="text-xs text-primary/50 mt-1">Solana Privacy Hackathon</p>
        </div>
      </div>
    </aside>
  );
}
