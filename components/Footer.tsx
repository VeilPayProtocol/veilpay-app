import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-12 px-6 border-t">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded bg-primary flex items-center justify-center">
            <Shield className="size-3 text-primary-foreground" />
          </div>
          <span className="font-semibold">VeilPay</span>
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" size="sm" asChild>
            <a
              href="https://x.com/VeilPay"
              target="_blank"
              rel="noopener noreferrer"
            >
              X (Twitter)
            </a>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a
              href="https://github.com/VeilPayProtocol"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </Button>
        </div>
      </div>
    </footer>
  );
}
