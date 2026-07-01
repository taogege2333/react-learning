import { useReducer, useCallback, useEffect } from "react";

// ━━━━━━━━━━ reducer 纯函数 ━━━━━━━━━━
// 所有状态变更逻辑集中在一处，类比 Vuex/Pinia 的 mutations

function todoReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [
        ...state,
        { id: Date.now(), text: action.text, completed: false },
      ];
    case "TOGGLE":
      return state.map((todo) =>
        todo.id === action.id
          ? { ...todo, completed: !todo.completed }
          : todo
      );
    case "DELETE":
      return state.filter((todo) => todo.id !== action.id);
    case "CLEAR_COMPLETED":
      return state.filter((todo) => !todo.completed);
    case "LOAD":
      return action.todos;
    case "UPDATE":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, text: action.text } : todo
      );
    case "TOGGLE_ALL":
      const allCompleted = state.every((todo) => todo.completed);
      return state.map((todo) => ({ ...todo, completed: !allCompleted }));
    default:
      return state;
  }
}

// 🧠 自定义 Hook：封装 todos 的所有状态逻辑
// 对应 Vue：useTodos composable
export function useTodos() {
  const [todos, dispatch] = useReducer(todoReducer, []);

  // 从 localStorage 加载
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      dispatch({ type: "LOAD", todos: JSON.parse(saved) });
    }
  }, []);

  // 自动保存
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = useCallback((text) => {
    dispatch({ type: "ADD", text });
  }, []);

  const toggleTodo = useCallback((id) => {
    dispatch({ type: "TOGGLE", id });
  }, []);

  const deleteTodo = useCallback((id) => {
    dispatch({ type: "DELETE", id });
  }, []);

  const updateTodo = useCallback((id, text) => {
    dispatch({ type: "UPDATE", id, text });
  }, []);

  const clearCompleted = useCallback(() => {
    dispatch({ type: "CLEAR_COMPLETED" });
  }, []);

  const toggleAll = useCallback(() => {
    dispatch({ type: "TOGGLE_ALL" });
  }, []);

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    updateTodo,
    clearCompleted,
    toggleAll,
  };
}
