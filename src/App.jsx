import { useState, useEffect, useRef, useCallback } from "react";
import { useTodos } from "./hooks/useTodos";
import { useFilter } from "./hooks/useFilter";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useCounter } from "./hooks/useCounter";
import { useTheme } from "./context/ThemeContext";

// ━━━━━━━━━━ 子组件 ━━━━━━━━━━

function TodoInput({ onAdd }) {
  const [text, setText] = useState("");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "flex", gap: "8px", marginBottom: "16px" }}
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="添加新任务..."
        style={{
          flex: 1,
          padding: "8px 12px",
          fontSize: "16px",
          borderRadius: "5px",
          border: isDark ? "1px solid white" : "1px solid #ccc",
          backgroundColor: isDark ? "#1e1e1e" : "transparent",
          color: isDark ? "white" : "black",
        }}
      />
      <button
        type="submit"
        style={{
          padding: "8px 16px",
          backgroundColor: "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        添加
      </button>
    </form>
  );
}

function TodoItem({ todo, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(todo.text);
  const inputRef = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "10px",
        gap: "10px",
        border: isDark ? "1px solid white" : "1px solid #ccc",
        backgroundColor: isDark ? "#1e1e1e" : "transparent",
        color: isDark ? "white" : "black",
      }}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        style={{ width: "18px", height: "18px", cursor: "pointer" }}
      />
      {editing ? (
        <input
          type="text"
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditing(false);
            if (e.key === "Enter") {
              onUpdate(todo.id, e.target.value);
              setEditing(false);
            }
          }}
          style={{
            flex: 1,
            padding: "4px 8px",
            fontSize: "16px",
            borderRadius: "4px",
            backgroundColor: isDark ? "#333" : "white",
            color: isDark ? "#fff" : "#333",
            border: isDark ? "1px solid #555" : "1px solid #2196F3",
          }}
        />
      ) : (
        <span
          style={{
            flex: 1,
            fontSize: "16px",
            textDecoration: todo.completed ? "line-through" : "none",
            color: todo.completed ? "#999" : isDark ? "#ddd" : "#333",
          }}
          onDoubleClick={() => {
            setEditing(true);
            setText(todo.text);
          }}
        >
          {todo.text}
        </span>
      )}
      <button
        onClick={() => onDelete(todo.id)}
        style={{
          padding: "4px 12px",
          backgroundColor: "#f44336",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "14px",
        }}
      >
        删除
      </button>
    </div>
  );
}

// ━━━━━━━━━━ 主组件 —— 变得超简洁！━━━━━━━━━━

function App() {
  // 🧠 自定义 Hook：一行替代原来的 useReducer + 一堆 useCallback + useEffect！
  const {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    updateTodo,
    clearCompleted,
    toggleAll,
  } = useTodos();

  // 🧠 自定义 Hook：一行替代原来的 useMemo 筛选 + 统计！
  const [filter, setFilter] = useLocalStorage("todo-filter", "all");
  const { filteredTodos, stats } = useFilter(todos, filter);

  const { count, isAutoRunning, increment, decrement, reset, toggleAuto } =
    useCounter();

  const themeContext = useTheme();

  return (
    <div>
      <button
        onClick={() => themeContext.toggleTheme()}
        style={{
          position: "absolute",
          top: "0",
          right: "20px",
          padding: "6px 16px",
          border: "1px solid #ccc",
          borderRadius: "5px",
          cursor: "pointer",
          backgroundColor: "white",
          color: "#333",
        }}
      >
        {themeContext.theme}
      </button>
      <div
        className="app"
        style={{
          maxWidth: "500px",
          margin: "40px auto",
          padding: "20px",
          fontFamily: "sans-serif",
        }}
      >
        <h1 style={{ textAlign: "center" }}>📝 TodoList（自定义 Hooks 版）</h1>

        {/* 输入框 */}
        <TodoInput onAdd={addTodo} />

        {/* 筛选按钮 */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "16px",
            justifyContent: "center",
          }}
        >
          <button
            onClick={toggleAll}
            style={{
              padding: "6px 16px",
              border: "1px solid #ccc",
              borderRadius: "5px",
              cursor: "pointer",
              backgroundColor: "#2196F3",
              color: "white",
            }}
          >
            {stats.total > 0 && stats.completed === stats.total
              ? "取消全选"
              : "全选"}
          </button>
          {[
            { key: "all", label: "全部" },
            { key: "active", label: "进行中" },
            { key: "completed", label: "已完成" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                padding: "6px 16px",
                border: "1px solid #ccc",
                borderRadius: "5px",
                cursor: "pointer",
                backgroundColor: filter === key ? "#2196F3" : "white",
                color: filter === key ? "white" : "#333",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 任务列表 */}
        {filteredTodos.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999" }}>
            {todos.length === 0 ? "还没有任务，添加一个吧！" : "没有匹配的任务"}
          </p>
        ) : (
          <div
            style={{
              border: "1px solid #eee",
              borderRadius: "5px",
              overflow: "hidden",
            }}
          >
            {filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onUpdate={updateTodo}
              />
            ))}
          </div>
        )}

        {/* 底部统计 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            padding: "12px",
            backgroundColor: "#f5f5f5",
            borderRadius: "5px",
            fontSize: "14px",
          }}
        >
          <span>
            共 {stats.total} 项，{stats.active} 项未完成
          </span>
          {stats.completed > 0 && (
            <button
              onClick={clearCompleted}
              style={{
                padding: "4px 12px",
                backgroundColor: "transparent",
                border: "1px solid #f44336",
                borderRadius: "5px",
                color: "#f44336",
                cursor: "pointer",
              }}
            >
              清除已完成
            </button>
          )}
        </div>
      </div>
      <hr style={{ margin: "30px 0" }} />
      <div style={{ textAlign: "center" }}>
        <h3>计数器（测试 useCounter Hook）</h3>
        <p>当前值：{count}</p>
        <button onClick={increment}>+1</button>
        <button onClick={decrement}>-1</button>
        <button onClick={toggleAuto}>{isAutoRunning ? "暂停" : "自动"}</button>
        <button onClick={reset}>重置</button>
      </div>
    </div>
  );
}

export default App;
