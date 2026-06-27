import { useState, useEffect } from "react";

function CounterButton({ label, onClick, disabled, color }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        margin: "5px",
        padding: "10px 20px",
        backgroundColor: color,
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function DisplayCard({ title, content }) {
  return (
    <div
      style={{
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "5px",
        marginBottom: "10px",
      }}
    >
      <h2>{title}</h2>
      <p style={{ fontSize: "24px" }}>{content}</p>
    </div>
  );
}

function App() {
  const [count, setCount] = useState(0);
  const [isAutoRunning, setIsAutoRunning] = useState(false);

  // ⚡ 场景1：自动递增计时器（带清理函数）
  // 对应 Vue: onMounted 设置定时器，onUnmounted 清除定时器
  useEffect(() => {
    let timer;
    if (isAutoRunning) {
      timer = setInterval(() => {
        setCount((prev) => prev + 1);
      }, 1000);
    }

    // 👇 清理函数：组件卸载或依赖变化时执行
    // Vue 的 onUnmounted 就是这个
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isAutoRunning]); // 👇 依赖数组：只有 isAutoRunning 变化时才重新执行

  // ⚡ 场景2：localStorage 持久化（依赖数组监听 count）
  // 对应 Vue: watch(count, () => { localStorage.setItem('count', count) })
  useEffect(() => {
    localStorage.setItem("counter", count);
  }, [count]); // 👇 依赖数组：只有 count 变化时才执行

  // ⚡ 场景3：组件挂载时从 localStorage 读取（空依赖数组）
  // 对应 Vue: onMounted
  useEffect(() => {
    const saved = localStorage.getItem("counter");
    if (saved) {
      setCount(parseInt(saved));
    }
  }, []); // 👇 空依赖数组：只在组件挂载时执行一次

  const handleIncrement = () => setCount((prev) => prev + 1);
  const handleDecrement = () => setCount((prev) => Math.max(0, prev - 1));
  const handleReset = () => setCount(0);
  const toggleAuto = () => setIsAutoRunning(!isAutoRunning);

  return (
    <div className="app" style={{ textAlign: "center", padding: "20px" }}>
      <DisplayCard title="计数器状态" content={`当前值：${count}`} />

      <div>
        <CounterButton label="+1" color="#4CAF50" onClick={handleIncrement} />
        <CounterButton
          label="-1"
          color="#f44336"
          onClick={handleDecrement}
          disabled={count <= 0}
        />
        <CounterButton
          label="重置"
          color="#9E9E9E"
          onClick={handleReset}
          disabled={count === 0}
        />
      </div>

      <div style={{ marginTop: "20px" }}>
        <CounterButton
          label={isAutoRunning ? "⏸ 暂停自动" : "▶ 开始自动"}
          color={isAutoRunning ? "#ff9800" : "#2196F3"}
          onClick={toggleAuto}
        />
      </div>

      {count === 0 && <p style={{ color: "red" }}>归零</p>}
      {count > 10 && <p style={{ color: "green" }}>超过10了！</p>}
    </div>
  );
}

export default App;
