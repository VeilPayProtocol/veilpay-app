import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-12 px-6 border-t">
      <div className="max-w-5xl mx-auto">
        {/* Main Footer Content */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="size-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg">VeilPay</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Confidential Tokens on Solana using Fully Homomorphic Encryption
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-12">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Protocol</h4>
              <div className="flex flex-col gap-2">
                <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground justify-start" asChild>
                  <a href="#cvct-protocol">CVCT Overview</a>
                </Button>
                <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground justify-start" asChild>
                  <a href="#how-it-works">How It Works</a>
                </Button>
                <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground justify-start" asChild>
                  <a href="/app">Launch App</a>
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Resources</h4>
              <div className="flex flex-col gap-2">
                <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground justify-start" asChild>
                  <a
                    href="https://github.com/VeilPayProtocol"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                </Button>
                <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground justify-start" asChild>
                  <a
                    href="https://x.com/VeilPay"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    X (Twitter)
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <Separator className="mb-6" />
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2026 VeilPay Protocol. Built for the Solana Privacy Hackathon.</p>
          <p className="font-mono text-xs">Powered by Inco Network FHE</p>
        </div>
      </div>
    </footer>
  );
}
