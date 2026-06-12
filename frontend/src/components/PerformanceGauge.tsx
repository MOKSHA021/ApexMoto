"use client";

import { useEffect, useRef, useState } from "react";
import { Zap, Gauge, Fuel, Weight, Cpu } from "lucide-react";

interface PerformanceGaugeProps {
  value: number;
  max: number;
  label: string;
  icon: "power" | "torque" | "mileage" | "weight" | "technology";
  unit?: string;
  size?: "sm" | "md" | "lg";
  color?: string;
}

const icons = {
  power: Zap,
  torque: Gauge,
  mileage: Fuel,
  weight: Weight,
  technology: Cpu,
};

const defaultColors = {
  power: "#FF5A1F",
  torque: "#FF3D00",
  mileage: "#10B981",
  weight: "#8B5CF6",
  technology: "#3B82F6",
};

export default function PerformanceGauge({
  value,
  max,
  label,
  icon,
  unit = "",
  size = "md",
  color,
}: PerformanceGaugeProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);

  const sizes = {
    sm: { width: 120, height: 120, strokeWidth: 8 },
    md: { width: 160, height: 160, strokeWidth: 10 },
    lg: { width: 200, height: 200, strokeWidth: 12 },
  };

  const { width, height, strokeWidth } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(value / max, 1);
  const offset = circumference - progress * circumference;
  const gaugeColor = color || defaultColors[icon];
  const Icon = icons[icon];

  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setAnimatedValue(value);
        clearInterval(timer);
      } else {
        setAnimatedValue(current);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className="transform -rotate-90"
        >
          {/* Background Circle */}
          <circle
            cx={width / 2}
            cy={height / 2}
            r={radius}
            fill="none"
            stroke="#1E1E1E"
            strokeWidth={strokeWidth}
          />
          
          {/* Progress Circle */}
          <circle
            cx={width / 2}
            cy={height / 2}
            r={radius}
            fill="none"
            stroke={gaugeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: "stroke-dashoffset 1s ease-out",
              filter: `drop-shadow(0 0 8px ${gaugeColor}40)`,
            }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex items-center justify-center mb-1">
            <Icon className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <div className="text-2xl font-bold text-white">
            {Math.round(animatedValue)}
            {unit && <span className="text-sm text-zinc-400 ml-1">{unit}</span>}
          </div>
        </div>
      </div>

      {/* Label */}
      <div className="mt-3 text-center">
        <p className="text-sm font-semibold text-zinc-400">{label}</p>
        <p className="text-xs text-zinc-600 mt-1">
          {Math.round((value / max) * 100)}% of max
        </p>
      </div>
    </div>
  );
}
