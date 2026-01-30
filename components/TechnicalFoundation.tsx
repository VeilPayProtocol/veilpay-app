"use client";

import { Section } from "@/components/ui/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Shield,
  Cpu,
  Lock,
  Zap,
  ArrowRight,
  CheckCircle,
  Network,
} from "lucide-react";

const architectureLayers = [
  {
    icon: Shield,
    title: "CVCT Protocol",
    description: "Confidential token accounts with encrypted balances and transfers",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    icon: Lock,
    title: "Inco FHE Layer",
    description: "Fully Homomorphic Encryption coprocessor for encrypted computation",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
  {
    icon: Zap,
    title: "Solana Runtime",
    description: "High-performance blockchain with sub-second finality",
    color: "text-green-500",
    bgColor: "bg-green-500/10",
  },
];

const securityFeatures = [
  {
    title: "End-to-End Encryption",
    description: "Balances encrypted from mint to burn. Only owners can decrypt.",
  },
  {
    title: "Zero Validators See Balances",
    description: "Even network validators cannot view encrypted token amounts.",
  },
  {
    title: "Cryptographic Guarantees",
    description: "FHE ensures mathematical correctness of encrypted operations.",
  },
  {
    title: "Selective Disclosure",
    description: "Reveal balances to auditors or regulators when required.",
  },
];

const fheOperations = [
  { operation: "Add", description: "enc(a) + enc(b) = enc(a+b)", symbol: "+" },
  { operation: "Subtract", description: "enc(a) - enc(b) = enc(a-b)", symbol: "−" },
  { operation: "Compare", description: "enc(a) > enc(b) = enc(bool)", symbol: ">" },
  { operation: "Multiply", description: "enc(a) × c = enc(a×c)", symbol: "×" },
];

export function TechnicalFoundation() {
  return (
    <Section id="technical" className="bg-muted/30">
      <div className="space-y-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl"
        >
          <Badge variant="outline" className="mb-4 font-mono text-xs">
            TECHNICAL DEEP DIVE
          </Badge>
          <h2 className="text-3xl md:text-4xl font-semibold mb-4 tracking-tight">
            How CVCT Works Under the Hood
          </h2>
          <p className="text-lg text-muted-foreground">
            CVCT combines Solana&apos;s performance with Inco Network&apos;s FHE
            coprocessor to enable truly confidential on-chain tokens.
          </p>
        </motion.div>

        {/* Architecture Stack */}
        <div className="grid md:grid-cols-3 gap-6">
          {architectureLayers.map((layer, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`size-10 rounded-lg ${layer.bgColor} flex items-center justify-center`}>
                      <layer.icon className={`size-5 ${layer.color}`} />
                    </div>
                    {index < architectureLayers.length - 1 && (
                      <ArrowRight className="size-4 text-muted-foreground hidden md:block absolute right-4" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{layer.title}</h3>
                  <p className="text-sm text-muted-foreground">{layer.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* FHE Operations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-2 gap-8"
        >
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="size-5 text-primary" />
              <h3 className="text-xl font-semibold">FHE Operations</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Fully Homomorphic Encryption allows computation on encrypted data.
              CVCT uses these primitives for all token operations.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {fheOperations.map((op, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg bg-muted/50 border border-border"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="size-6 rounded bg-primary/10 flex items-center justify-center font-mono text-primary text-sm">
                      {op.symbol}
                    </span>
                    <span className="font-medium text-sm">{op.operation}</span>
                  </div>
                  <code className="text-xs text-muted-foreground font-mono">
                    {op.description}
                  </code>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <Network className="size-5 text-primary" />
              <h3 className="text-xl font-semibold">Security Guarantees</h3>
            </div>
            <div className="space-y-3">
              {securityFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-lg bg-background border"
                >
                  <CheckCircle className="size-5 text-green-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Code Example */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b">
              <div className="flex gap-1.5">
                <div className="size-3 rounded-full bg-red-500/50" />
                <div className="size-3 rounded-full bg-yellow-500/50" />
                <div className="size-3 rounded-full bg-green-500/50" />
              </div>
              <span className="text-xs text-muted-foreground font-mono">
                cvct_transfer.rs
              </span>
            </div>
            <CardContent className="p-0">
              <pre className="p-4 text-sm font-mono overflow-x-auto">
                <code className="text-muted-foreground">
                  <span className="text-purple-400">{"// CVCT Confidential Transfer"}</span>
                  {"\n"}
                  <span className="text-blue-400">pub fn</span>{" "}
                  <span className="text-yellow-400">transfer</span>
                  {"(ctx: Context<Transfer>, encrypted_amount: "}
                  <span className="text-green-400">Euint128</span>
                  {") -> Result<()> {\n"}
                  {"    "}
                  <span className="text-purple-400">{"// Subtract from sender (encrypted)"}</span>
                  {"\n"}
                  {"    ctx.accounts.sender.balance = inco_sub(\n"}
                  {"        ctx.accounts.sender.balance,\n"}
                  {"        encrypted_amount\n"}
                  {"    )?;\n\n"}
                  {"    "}
                  <span className="text-purple-400">{"// Add to recipient (encrypted)"}</span>
                  {"\n"}
                  {"    ctx.accounts.recipient.balance = inco_add(\n"}
                  {"        ctx.accounts.recipient.balance,\n"}
                  {"        encrypted_amount\n"}
                  {"    )?;\n\n"}
                  {"    "}
                  <span className="text-blue-400">Ok</span>{"(())\n"}
                  {"}"}
                </code>
              </pre>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Section>
  );
}
