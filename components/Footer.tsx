import { Section } from "@/components/ui/Section";

export function Footer() {
  return (
    <footer className="py-12 px-6 border-t border-primary/10">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="font-semibold text-lg tracking-tight">
          VeilPay
        </div>
        
        <div className="flex gap-8 text-sm font-medium text-primary/60">
          <a 
            href="https://x.com/VeilPay" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            X (Twitter)
          </a>
          <a 
            href="https://github.com/VeilPayProtocol" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
