"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface NeumorphicButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}

export default function NeumorphicButton({
  children,
  onClick,
  className = "",
  variant = "primary",
  disabled = false,
}: NeumorphicButtonProps) {
  const getColors = () => {
    const shadow =
      "shadow-[4px_4px_10px_rgba(80,70,150,0.12),-4px_-4px_10px_rgba(255,255,255,0.9)]";
    switch (variant) {
      case "danger":
        return `bg-rose-500/10 text-rose-600 ${shadow}`;
      case "secondary":
        return `bg-white text-slate-600 ${shadow}`;
      default:
        return `bg-indigo-500/10 text-indigo-600 ${shadow}`;
    }
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02, boxShadow: "6px 6px 14px rgba(80,70,150,0.18), -4px -4px 10px rgba(255,255,255,0.95)" } : {}}
      whileTap={!disabled ? { scale: 0.98, boxShadow: "inset 2px 2px 6px rgba(80,70,150,0.20), inset -2px -2px 6px rgba(255,255,255,0.9)" } : {}}
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${getColors()} ${className}`}
    >
      {children}
    </motion.button>
  );
}
