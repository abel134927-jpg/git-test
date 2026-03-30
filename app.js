(() => {
  const STORAGE_KEY = "todo-app-items";

  const todoForm = document.getElementById("todoForm");
  const todoInput = document.getElementById("todoInput");
  const todoList = document.getElementById("todoList");
  const todoCount = document.getElementById("todoCount");
  const clearCompleted = document.getElementById("clearCompleted");
  const filterBtns = document.querySelectorAll(".filter-btn");

  let todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  let currentFilter = "all";

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function getFilteredTodos() {
    if (currentFilter === "active") return todos.filter((t) => !t.completed);
    if (currentFilter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }

  function updateCount() {
    const active = todos.filter((t) => !t.completed).length;
    todoCount.textContent = `${active} 個項目`;
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");
    li.dataset.id = todo.id;

    li.innerHTML = `
      <label class="checkbox">
        <input type="checkbox" ${todo.completed ? "checked" : ""}>
        <span class="checkmark"></span>
      </label>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="delete-btn" title="刪除">&#x2715;</button>
    `;

    const checkbox = li.querySelector("input[type=checkbox]");
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const deleteBtn = li.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", () => removeTodo(todo.id, li));

    return li;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function renderEmpty() {
    todoList.innerHTML = `
      <li class="empty-state">
        <div class="icon">&#x1F4CB;</div>
        <p>${currentFilter === "completed" ? "還沒有已完成的任務" : currentFilter === "active" ? "所有任務都已完成！" : "尚無待辦事項，新增一個吧！"}</p>
      </li>
    `;
  }

  function render() {
    const filtered = getFilteredTodos();
    todoList.innerHTML = "";

    if (filtered.length === 0) {
      renderEmpty();
    } else {
      filtered.forEach((todo) => {
        todoList.appendChild(createTodoElement(todo));
      });
    }

    updateCount();
  }

  function addTodo(text) {
    const todo = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: text.trim(),
      completed: false,
    };
    todos.unshift(todo);
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      saveTodos();
      render();
    }
  }

  function removeTodo(id, element) {
    element.classList.add("removing");
    element.addEventListener("animationend", () => {
      todos = todos.filter((t) => t.id !== id);
      saveTodos();
      render();
    });
  }

  todoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;
    addTodo(text);
    todoInput.value = "";
    todoInput.focus();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearCompleted.addEventListener("click", () => {
    todos = todos.filter((t) => !t.completed);
    saveTodos();
    render();
  });

  render();
})();
