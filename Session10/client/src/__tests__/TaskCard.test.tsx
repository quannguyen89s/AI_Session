import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskCard } from '../TaskCard';
import type { Task } from '../types';

const baseTask: Task = {
  id: 1,
  ownerId: 1,
  title: 'Write PRD draft',
  description: '',
  assignee: 'Lan',
  status: 'todo',
  priority: 'medium',
  dueDate: null,
  createdAt: '2026-10-01T00:00:00.000Z',
  updatedAt: '2026-10-01T00:00:00.000Z',
};

function renderCard(task: Task) {
  const onMove = vi.fn();
  render(
    <ul>
      <TaskCard task={task} userId={1} onMove={onMove} onEdit={vi.fn()} onDelete={vi.fn()} />
    </ul>,
  );
  return onMove;
}

describe('TaskCard', () => {
  it('a To do task can only move forward to Doing', async () => {
    const onMove = renderCard(baseTask);
    expect(screen.queryByRole('button', { name: /← / })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Doing →' }));
    expect(onMove).toHaveBeenCalledWith(baseTask, 'doing');
  });

  it('a Done task can only move back to Doing', () => {
    renderCard({ ...baseTask, status: 'done' });
    expect(screen.getByRole('button', { name: '← Doing' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: / →/ })).not.toBeInTheDocument();
  });

  it('shows "Unassigned" when there is no assignee', () => {
    renderCard({ ...baseTask, assignee: null });
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
  });

  it('lets teammates open comments without exposing task mutation controls', () => {
    renderCard({ ...baseTask, ownerId: 2 });
    expect(screen.getByRole('button', { name: 'Comments' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Write PRD draft' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete Write PRD draft' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Doing →' })).not.toBeInTheDocument();
  });
});
