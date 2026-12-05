"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "fade";
  delay?: number; // delay in ms
  duration?: number; // duration in ms
  threshold?: number; // 0 to 1
}

export default function ScrollReveal({
  children,
  className = "",
  direction = "up",
  delay = 0,
  duration = 600,
  threshold = 0.05,
}: ScrollRevealProps) {
  // Always start visible (Zero White-Out): SSR HTML & non-JS crawlers never see opacity-0
  const [isOffset, setIsOffset] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentEl = elementRef.current;
    if (!currentEl || typeof IntersectionObserver === "undefined") {
      return;
    }

    // Only apply subtle transform motion to elements that start below the current viewport
    const rect = currentEl.getBoundingClientRect();
    if (rect.top <= window.innerHeight) {
      return;
    }

    setIsOffset(true);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsOffset(false);
          observer.unobserve(currentEl);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -5% 0px",
      }
    );

    observer.observe(currentEl);

    return () => {
      observer.unobserve(currentEl);
    };
  }, [threshold]);

  // Subtle transform-only direction translations (never hides text with opacity-0)
  const getDirectionClass = () => {
    switch (direction) {
      case "up":
        return "translate-y-4";
      case "down":
        return "-translate-y-4";
      case "left":
        return "translate-x-4";
      case "right":
        return "-translate-x-4";
      case "fade":
      default:
        return "";
    }
  };

  const style = {
    transitionDuration: `${duration}ms`,
    transitionDelay: `${delay}ms`,
  };

  return (
    <div
      ref={elementRef}
      style={style}
      className={`opacity-100 transition-transform ease-out motion-reduce:transition-none motion-reduce:transform-none ${
        isOffset ? getDirectionClass() : "translate-x-0 translate-y-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}
