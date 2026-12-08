const STATUSES = ['todo', 'doing', 'done'];

// In-memory state only (resets on page reload)
let tasks = [
  { id: 1, title: 'Set up project repo', status: 'done' },
  { id: 2, title: 'Design task board layout', status: 'doing' },
  { id: 3, title: 'Add more sample tasks', status: 'todo' },
];
let nextId = 4;

const form = document.getElementById('task-form');
const input = document.getElementById('task-input');

function moveTask(id, direction) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  const idx = STATUSES.indexOf(task.status);
  const nextIdx = idx + direction;
  if (nextIdx >= 0 && nextIdx < STATUSES.length) {
    task.status = STATUSES[nextIdx];
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((item) => item.id !== id);
  render();
}

function render() {
  STATUSES.forEach((status) => {
    const listEl = document.getElementById(`list-${status}`);
    listEl.innerHTML = '';

    const columnTasks = tasks.filter((t) => t.status === status);
    columnTasks.forEach((task) => {
      const card = document.createElement('div');
      card.className = 'task-card';

      const title = document.createElement('p');
      title.className = 'task-title';
      title.textContent = task.title;

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      if (status !== 'todo') {
        const leftBtn = document.createElement('button');
        leftBtn.type = 'button';
        leftBtn.textContent = '← Back';
        leftBtn.addEventListener('click', () => moveTask(task.id, -1));
        actions.appendChild(leftBtn);
      }

      if (status !== 'done') {
        const rightBtn = document.createElement('button');
        rightBtn.type = 'button';
        rightBtn.textContent = 'Next →';
        rightBtn.addEventListener('click', () => moveTask(task.id, 1));
        actions.appendChild(rightBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteTask(task.id));
      actions.appendChild(delBtn);

      card.appendChild(title);
      card.appendChild(actions);
      listEl.appendChild(card);
    });
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value;
  if (!title.trim()) return;

  tasks.push({
    id: nextId++,
    title,
    status: 'todo',
  });
  input.value = '';
  render();
});

render();
