import { useEffect, useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  testId?: string;
}

export function AnimatedCounter({
  value,
  decimals = 2,
  duration = 0.5,
  className = "",
  prefix = "",
  suffix = "",
  testId,
}: AnimatedCounterProps) {
  const spring = useSpring(value, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const display = useTransform(spring, (latest) => {
    return prefix + latest.toFixed(decimals) + suffix;
  });

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return (
    <motion.span
      className={className}
      data-testid={testId}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {display}
    </motion.span>
  );
}

interface AnimatedPercentageProps {
  value: number;
  className?: string;
  testId?: string;
}

export function AnimatedPercentage({
  value,
  className = "",
  testId,
}: AnimatedPercentageProps) {
  const spring = useSpring(value, {
    stiffness: 100,
    damping: 30,
  });

  const display = useTransform(spring, (latest) => {
    const sign = latest >= 0 ? "+" : "";
    return `${sign}${latest.toFixed(2)}%`;
  });

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return (
    <motion.span
      className={className}
      data-testid={testId}
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 25 }}
    >
      {display}
    </motion.span>
  );
}
