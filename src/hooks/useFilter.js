import { useMemo } from "react";

// 🧠 自定义 Hook：封装筛选和统计逻辑
// 对应 Vue：computed 属性
export function useFilter(todos, filter) {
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

  const stats = useMemo(
    () => ({
      total: todos.length,
      active: todos.filter((t) => !t.completed).length,
      completed: todos.filter((t) => t.completed).length,
    }),
    [todos]
  );

  return { filteredTodos, stats };
}
