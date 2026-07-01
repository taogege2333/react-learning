import { useEffect, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";

export function useCounter(initialValue = 0) {
  // 状态：count、isAutoRunning
  // 方法：increment、decrement、reset、toggleAuto
  // 副作用：自动计时器（清理函数）、localStorage 持久化
  const [count, setCount] = useLocalStorage("counter", initialValue);
  const [isAutoRunning, setIsAutoRunning] = useState(false);

  const increment = () => {
    setCount((prev) => prev + 1);
  };

  const decrement = () => {
    setCount((prev) => (prev - 1 < 0 ? 0 : prev - 1));
  };

  const reset = () => {
    setCount(0);
  };

  const toggleAuto = () => {
    setIsAutoRunning((prev) => !prev);
  };

  useEffect(() => {
    if (!isAutoRunning) return; // 不启动计时器，什么都不做

    const timer = setInterval(() => {
      increment();
    }, 1000);

    return () => clearInterval(timer); // 清理函数：关闭时自动清除
  }, [isAutoRunning]);

  return { count, isAutoRunning, increment, decrement, reset, toggleAuto };
}
