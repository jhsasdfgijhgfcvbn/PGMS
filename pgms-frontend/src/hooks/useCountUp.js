import { useState, useEffect, useRef } from "react";

export const useCountUp = (target, duration = 700) => {
  const [count, setCount] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const end = Number(target) || 0;
    if (end === prevRef.current) return;
    const start = prevRef.current;
    prevRef.current = end;

    const startTime = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      setCount(Math.round(start + (end - start) * easeOut(progress)));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, duration]);

  return count;
};
