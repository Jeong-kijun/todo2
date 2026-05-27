# todo-app - Design Document (Starter)

> Version: 1.0.0 | Date: 2026-05-27 | Status: Complete
> Level: Starter | Plan: docs/01-plan/features/todo-app.plan.md

---

## 1. Overview
The todo app is a static single-page application. It lets the user add todos through a modal form and renders two main sections: today's todos first, then the complete todo list.

## 2. Page Structure
- `header`: App title, current date summary, and "새 할 일 추가" button.
- `main`: Today's todo section followed by list/calendar view toggle for all todos.
- `dialog/modal`: Form for title, detail, date, and time.

## 3. Design

### 3.1 Layout
- Use a centered application shell with a compact header.
- Today's todos should be visually prominent at the top.
- The area between today's section and the lower content should offer "목록으로 보기" and "달력으로 보기" controls.
- The full todo list should use a clean vertical list below.
- The modal should overlay the page with a focused form.

### 3.2 Styling
- Use a light productivity-tool interface with neutral surfaces and restrained accent colors.
- Support mobile screens with single-column layout and full-width controls.
- Keep controls large enough for touch input.

## 4. Components
- Add todo button.
- View toggle buttons.
- Todo form modal.
- Todo card renderer.
- Calendar month renderer.
- Empty states for today's todos and all todos.
- Firebase Realtime Database integration for loading and saving todos.

## 5. Data Model
Each todo is represented as:

```js
{
  id: string,
  title: string,
  description: string,
  date: "YYYY-MM-DD",
  time: "HH:mm"
}
```

## 6. Behavior
- The add button opens the modal.
- Cancel, close, overlay click, and Escape close the modal.
- Submitting the form validates title, date, and time.
- A submitted todo is pushed to Firebase Realtime Database under `todos`.
- Firebase records use `title`, `description`, `date`, and `time` fields.
- The UI subscribes to Firebase updates and renders saved todos.
- Todos matching today's local date appear in the top section.
- Clicking "목록으로 보기" shows all todos as a list.
- Clicking "달력으로 보기" shows all todos on their calendar dates.
- Calendar month navigation changes the visible month.

## 7. Implementation Order
1. HTML structure.
2. CSS styling.
3. JavaScript interactivity.
4. Browser smoke check.

## 8. Learning Points
- Semantic HTML sections and forms.
- CSS layout and responsive design.
- DOM events, array state, date comparison, and rendering.
