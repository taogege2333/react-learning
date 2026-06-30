import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useReducer,
  useRef,
} from "react";

// ━━━━━━━━━━ useReducer 核心 ━━━━━━━━━━

// 1️⃣ 定义 action 类型（像 Vuex 的 mutation 名）
// 2️⃣ reducer 函数：接收旧状态 + action，返回新状态
//    （像 Vuex 的 mutations，但它是纯函数）
// 3️⃣ dispatch：触发 action（像 Vuex 的 commit）

function todoReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [
        ...state,
        { id: Date.now(), text: action.text, editing: false, completed: false },
      ];
    case "TOGGLE":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, completed: !todo.completed } : todo,
      );
    case "DELETE":
      return state.filter((todo) => todo.id !== action.id);
    case "CLEAR_COMPLETED":
      return state.filter((todo) => !todo.completed);
    case "LOAD":
      return action.todos;
    case "UPDATE":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, text: action.text } : todo,
      );
    case "TOGGLE_ALL":
      // reducer 自己判断：如果还有未完成的，就全选；否则取消全选
      const allCompleted = state.every((todo) => todo.completed);
      return state.map((todo) => ({ ...todo, completed: !allCompleted }));
    default:
      return state;
  }
}

// ━━━━━━━━━━ 子组件 ━━━━━━━━━━

function TodoInput({ onAdd }) {
  const [text, setText] = useState("");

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
          border: "1px solid #ccc",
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

  // 进入编辑模式时自动聚焦输入框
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
        borderBottom: "1px solid #eee",
        gap: "10px",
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
            border: "1px solid #2196F3",
          }}
        />
      ) : (
        <span
          style={{
            flex: 1,
            fontSize: "16px",
            textDecoration: todo.completed ? "line-through" : "none",
            color: todo.completed ? "#999" : "#333",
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

// ━━━━━━━━━━ 主组件 ━━━━━━━━━━

function App() {
  // useReducer：useState 的升级版，适合复杂状态逻辑
  // 对应 Vue：Vuex/Pinia 的 state + mutations
  const [todos, dispatch] = useReducer(todoReducer, []);
  const [filter, setFilter] = useState("all"); // "all" | "active" | "completed"

  // ⚡ 从 localStorage 加载
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      dispatch({ type: "LOAD", todos: JSON.parse(saved) });
    }
  }, []);

  // ⚡ 自动保存到 localStorage
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // ⚡ useMemo：筛选任务列表（对应 Vue computed）
  const filteredTodos = useMemo(() => {
    switch (filter) {
      case "active":
        return todos.filter((t) => !t.completed);
      case "completed":
        return todos.filter((t) => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  // ⚡ useMemo：统计信息（对应 Vue computed）
  const stats = useMemo(
    () => ({
      total: todos.length,
      active: todos.filter((t) => !t.completed).length,
      completed: todos.filter((t) => t.completed).length,
    }),
    [todos],
  );

  // ⚡ useCallback：dispatch 不需要处理函数缓存
  const handleAdd = useCallback((text) => {
    dispatch({ type: "ADD", text });
  }, []);

  const handleToggle = useCallback((id) => {
    dispatch({ type: "TOGGLE", id });
  }, []);

  const handleDelete = useCallback((id) => {
    dispatch({ type: "DELETE", id });
  }, []);

  const handleUpdate = useCallback((id, text) => {
    dispatch({ type: "UPDATE", id, text });
  }, []);

  const handleClearCompleted = useCallback(() => {
    dispatch({ type: "CLEAR_COMPLETED" });
  }, []);

  const handleAllSelected = useCallback(() => {
    dispatch({ type: "TOGGLE_ALL" });
  }, []);

  return (
    <div
      className="app"
      style={{
        maxWidth: "500px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ textAlign: "center" }}>📝 TodoList</h1>

      {/* 输入框 */}
      <TodoInput onAdd={handleAdd} />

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
          onClick={handleAllSelected}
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
              onToggle={handleToggle}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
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
            onClick={handleClearCompleted}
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
  );
}

export default App;
