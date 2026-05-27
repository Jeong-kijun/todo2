import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getDatabase,
  onValue,
  push,
  ref
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyClRprDSI2SQbK56TOBLsAtBC675hmcSHA",
  authDomain: "todo-f5004.firebaseapp.com",
  databaseURL: "https://todo-f5004-default-rtdb.firebaseio.com",
  projectId: "todo-f5004",
  storageBucket: "todo-f5004.firebasestorage.app",
  messagingSenderId: "170923451798",
  appId: "1:170923451798:web:c8c614ea9bf562864469b7",
  measurementId: "G-8H5PHVD7LB"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const todosRef = ref(database, "todos");

const todayLabel = document.querySelector("#todayLabel");
const todayCount = document.querySelector("#todayCount");
const allCount = document.querySelector("#allCount");
const todayTodoList = document.querySelector("#todayTodoList");
const allTodoList = document.querySelector("#allTodoList");
const todayEmpty = document.querySelector("#todayEmpty");
const allEmpty = document.querySelector("#allEmpty");
const todoModal = document.querySelector("#todoModal");
const openModalButton = document.querySelector("#openModalButton");
const closeModalButton = document.querySelector("#closeModalButton");
const cancelButton = document.querySelector("#cancelButton");
const todoForm = document.querySelector("#todoForm");
const todoTitle = document.querySelector("#todoTitle");
const todoDetail = document.querySelector("#todoDetail");
const todoDate = document.querySelector("#todoDate");
const todoTime = document.querySelector("#todoTime");
const formError = document.querySelector("#formError");
const submitButton = document.querySelector("#submitButton");
const listViewButton = document.querySelector("#listViewButton");
const calendarViewButton = document.querySelector("#calendarViewButton");
const listViewPanel = document.querySelector("#listViewPanel");
const calendarViewPanel = document.querySelector("#calendarViewPanel");
const calendarGrid = document.querySelector("#calendarGrid");
const calendarTitle = document.querySelector("#calendarTitle");
const prevMonthButton = document.querySelector("#prevMonthButton");
const nextMonthButton = document.querySelector("#nextMonthButton");

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long"
});

const shortDateFormatter = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "short"
});

const monthFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long"
});

let visibleMonth = new Date();
let todos = [];

function getTodayKey() {
  return toDateInputValue(new Date());
}

function getCurrentTimeValue() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDisplayDate(dateKey) {
  return shortDateFormatter.format(parseDateKey(dateKey));
}

function formatDisplayTime(time) {
  return time ? ` ${time}` : "";
}

function createTodoCard(todo) {
  const card = document.createElement("article");
  card.className = "todo-card";

  const header = document.createElement("div");
  header.className = "todo-card-header";

  const title = document.createElement("h3");
  title.className = "todo-title";
  title.textContent = todo.title;

  const date = document.createElement("time");
  date.className = "todo-date";
  date.dateTime = `${todo.date}${todo.time ? `T${todo.time}` : ""}`;
  date.textContent = `${formatDisplayDate(todo.date)}${formatDisplayTime(todo.time)}`;

  const detail = document.createElement("p");
  detail.className = "todo-detail";
  detail.textContent = todo.description || "상세 내용이 없습니다.";

  header.append(title, date);
  card.append(header, detail);

  return card;
}

function renderTodoList(target, items) {
  target.replaceChildren();
  items.forEach((todo) => {
    target.append(createTodoCard(todo));
  });
}

function createCalendarDay(date, currentMonth, items) {
  const day = document.createElement("article");
  const dateKey = toDateInputValue(date);
  const isCurrentMonth = date.getMonth() === currentMonth;
  const isToday = dateKey === getTodayKey();

  day.className = "calendar-day";
  day.classList.toggle("is-muted", !isCurrentMonth);
  day.classList.toggle("is-today", isToday);
  day.setAttribute("aria-label", `${formatDisplayDate(dateKey)} 할 일 ${items.length}개`);

  const number = document.createElement("span");
  number.className = "calendar-date-number";
  number.textContent = String(date.getDate());

  const list = document.createElement("ul");
  list.className = "calendar-todos";

  items.slice(0, 3).forEach((todo) => {
    const item = document.createElement("li");
    item.textContent = `${todo.time ? `${todo.time} ` : ""}${todo.title}`;
    list.append(item);
  });

  if (items.length > 3) {
    const more = document.createElement("li");
    more.className = "calendar-more";
    more.textContent = `+${items.length - 3}개 더`;
    list.append(more);
  }

  day.append(number, list);
  return day;
}

function renderCalendar() {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDate = new Date(year, month, 1);
  const startDate = new Date(year, month, 1 - firstDate.getDay());

  calendarTitle.textContent = monthFormatter.format(visibleMonth);
  calendarGrid.replaceChildren();

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    const dateKey = toDateInputValue(date);
    const items = todos.filter((todo) => todo.date === dateKey);
    calendarGrid.append(createCalendarDay(date, month, items));
  }
}

function sortTodos(items) {
  return [...items].sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) {
      return dateCompare;
    }
    return (a.time || "").localeCompare(b.time || "");
  });
}

function renderTodos() {
  const todayKey = getTodayKey();
  const sortedTodos = sortTodos(todos);
  const todayTodos = sortedTodos.filter((todo) => todo.date === todayKey);

  renderTodoList(todayTodoList, todayTodos);
  renderTodoList(allTodoList, sortedTodos);
  renderCalendar();

  todayCount.textContent = `${todayTodos.length}개`;
  allCount.textContent = `${todos.length}개`;
  todayEmpty.classList.toggle("is-visible", todayTodos.length === 0);
  allEmpty.classList.toggle("is-visible", todos.length === 0);
}

function setViewMode(mode) {
  const isListMode = mode === "list";

  listViewButton.classList.toggle("is-active", isListMode);
  calendarViewButton.classList.toggle("is-active", !isListMode);
  listViewButton.setAttribute("aria-pressed", String(isListMode));
  calendarViewButton.setAttribute("aria-pressed", String(!isListMode));
  listViewPanel.classList.toggle("is-hidden", !isListMode);
  calendarViewPanel.classList.toggle("is-hidden", isListMode);
}

function openModal() {
  todoModal.classList.add("is-open");
  todoModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  todoDate.value = getTodayKey();
  todoTime.value = getCurrentTimeValue();
  formError.textContent = "";
  setTimeout(() => todoTitle.focus(), 0);
}

function closeModal() {
  todoModal.classList.remove("is-open");
  todoModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  todoForm.reset();
  formError.textContent = "";
  submitButton.disabled = false;
  submitButton.textContent = "추가하기";
  openModalButton.focus();
}

async function handleSubmit(event) {
  event.preventDefault();

  const title = todoTitle.value.trim();
  const description = todoDetail.value.trim();
  const date = todoDate.value;
  const time = todoTime.value;

  if (!title || !date || !time) {
    formError.textContent = "할 일 제목, 날짜, 시간을 입력해 주세요.";
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "저장 중...";
  formError.textContent = "";

  try {
    await push(todosRef, {
      title,
      description,
      date,
      time
    });

    visibleMonth = parseDateKey(date);
    closeModal();
  } catch (error) {
    formError.textContent = "Firebase 저장에 실패했습니다. 데이터베이스 권한과 연결 상태를 확인해 주세요.";
    submitButton.disabled = false;
    submitButton.textContent = "추가하기";
    console.error(error);
  }
}

function subscribeTodos() {
  onValue(todosRef, (snapshot) => {
    const data = snapshot.val() || {};
    todos = Object.entries(data).map(([id, value]) => ({
      id,
      title: value.title || "",
      description: value.description || "",
      date: value.date || getTodayKey(),
      time: value.time || ""
    }));
    renderTodos();
  }, (error) => {
    formError.textContent = "Firebase 데이터를 불러오지 못했습니다.";
    console.error(error);
  });
}

todayLabel.textContent = dateFormatter.format(new Date());
openModalButton.addEventListener("click", openModal);
closeModalButton.addEventListener("click", closeModal);
cancelButton.addEventListener("click", closeModal);
todoForm.addEventListener("submit", handleSubmit);
listViewButton.addEventListener("click", () => setViewMode("list"));
calendarViewButton.addEventListener("click", () => setViewMode("calendar"));
prevMonthButton.addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
  renderCalendar();
});
nextMonthButton.addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  renderCalendar();
});

todoModal.addEventListener("click", (event) => {
  if (event.target === todoModal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && todoModal.classList.contains("is-open")) {
    closeModal();
  }
});

renderTodos();
subscribeTodos();
