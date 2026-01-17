const STORAGE_KEY = "mire.todo.items";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const count = document.querySelector("#todo-count");

let todos = [];

const saveTodos = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
};

const loadTodos = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Failed to parse saved todos.", error);
    return [];
  }
};

const updateCount = () => {
  count.textContent = String(todos.length);
};

const createTodoItem = (todo) => {
  const item = document.createElement("li");
  item.className = "todo-item";
  item.dataset.id = todo.id;

  const text = document.createElement("span");
  text.className = "todo-item__text";
  text.textContent = todo.text;

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.dataset.action = "edit";
  editBtn.textContent = "수정";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.dataset.action = "delete";
  deleteBtn.textContent = "삭제";

  actions.append(editBtn, deleteBtn);
  item.append(text, actions);

  return item;
};

const renderTodos = () => {
  list.innerHTML = "";
  const fragment = document.createDocumentFragment();
  todos.forEach((todo) => {
    fragment.append(createTodoItem(todo));
  });
  list.append(fragment);
  updateCount();
};

const addTodo = (text) => {
  const trimmed = text.trim();
  if (!trimmed) {
    return;
  }

  const todo = {
    id: crypto.randomUUID(),
    text: trimmed,
  };

  todos.unshift(todo);
  saveTodos();
  renderTodos();
};

const startEdit = (item) => {
  if (!item) return;
  const id = item.dataset.id;
  const todo = todos.find((entry) => entry.id === id);
  if (!todo) return;

  item.classList.add("editing");
  const currentText = todo.text;

  item.innerHTML = "";
  const inputField = document.createElement("input");
  inputField.type = "text";
  inputField.value = currentText;
  inputField.maxLength = 120;

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.dataset.action = "save";
  saveBtn.textContent = "저장";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.dataset.action = "cancel";
  cancelBtn.textContent = "취소";

  actions.append(saveBtn, cancelBtn);
  item.append(inputField, actions);

  inputField.focus();
  inputField.setSelectionRange(currentText.length, currentText.length);
};

const finishEdit = (item, shouldSave) => {
  const id = item.dataset.id;
  const todo = todos.find((entry) => entry.id === id);
  if (!todo) return;

  if (shouldSave) {
    const inputField = item.querySelector("input[type='text']");
    const trimmed = inputField.value.trim();
    if (trimmed) {
      todo.text = trimmed;
      saveTodos();
    }
  }

  item.classList.remove("editing");
  const newItem = createTodoItem(todo);
  item.replaceWith(newItem);
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const action = target.dataset.action;
  const item = target.closest(".todo-item");
  if (!item) return;

  if (action === "delete") {
    todos = todos.filter((todo) => todo.id !== item.dataset.id);
    saveTodos();
    renderTodos();
    return;
  }

  if (action === "edit") {
    startEdit(item);
    return;
  }

  if (action === "cancel") {
    finishEdit(item, false);
    return;
  }

  if (action === "save") {
    finishEdit(item, true);
  }
});

list.addEventListener("keydown", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.type !== "text") return;

  if (event.key === "Enter") {
    const item = target.closest(".todo-item");
    if (item) {
      event.preventDefault();
      finishEdit(item, true);
    }
  }

  if (event.key === "Escape") {
    const item = target.closest(".todo-item");
    if (item) {
      finishEdit(item, false);
    }
  }
});

todos = loadTodos();
renderTodos();
