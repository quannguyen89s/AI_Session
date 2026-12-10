import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { isOverdue } from '../dates';
import { TaskCard } from '../TaskCard';
import type { Task } from '../types';

// US-04 – Overdue indicator (written before the implementation)
const task: Task = {
  id: 1,
  ownerId: 1,
  title: 'Submit report',
  description: '',
  assignee: null,
  status: 'todo',
  priority: 'medium',
  dueDate: '2026-10-01',
  createdAt: '2026-09-01T00:00:00.000Z',
  updatedAt: '2026-09-01T00:00:00.000Z',
};

describe('isOverdue', () => {
  it('is true when not done and the due date is before today', () => {
    expect(isOverdue(task, '2026-10-02')).toBe(true);
  });

  it('is false on the due date itself', () => {
    expect(isOverdue(task, '2026-10-01')).toBe(false);
  });

  it('is false for done tasks', () => {
    expect(isOverdue({ ...task, status: 'done' }, '2026-12-31')).toBe(false);
  });

  it('is false when there is no due date', () => {
    expect(isOverdue({ ...task, dueDate: null }, '2026-12-31')).toBe(false);
  });
});

describe('TaskCard overdue badge', () => {
  it('shows "Overdue" for a past due date', () => {
    render(
      <ul>
        <TaskCard task={{ ...task, dueDate: '2000-01-01' }} userId={1} onMove={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />
      </ul>,
    );
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });
});
