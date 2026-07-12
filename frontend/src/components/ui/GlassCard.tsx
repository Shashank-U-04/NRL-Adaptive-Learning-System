"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function GlassCard({
  children,
  className = "",
  hover = true,
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, backgroundColor: "rgba(255, 255, 255, 0.85)" } : {}}
      className={`relative overflow-hidden rounded-2xl border border-black/[0.06] bg-white/70 p-6 backdrop-blur-xl transition-colors duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] ${className}`}
    >
      {/* Decorative gradient flare */}
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-indigo-400/20 blur-[80px]" />
      <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-violet-400/15 blur-[80px]" />
      
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
