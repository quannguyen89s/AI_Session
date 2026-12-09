import { describe, expect, it } from 'vitest';
import { sortByPriority } from '../taskOrder';
import type { Task, TaskPriority } from '../types';

// US-05 – columns ordered high → medium → low, newest first within a priority
function task(id: number, priority: TaskPriority, createdAt: string): Task {
  return {
    id,
    ownerId: 1,
    title: `Task ${id}`,
    description: '',
    assignee: null,
    status: 'todo',
    priority,
    dueDate: null,
    createdAt,
    updatedAt: createdAt,
  };
}

describe('sortByPriority', () => {
  it('orders high, then medium, then low', () => {
    const sorted = sortByPriority([
      task(1, 'low', '2026-10-01T00:00:00Z'),
      task(2, 'high', '2026-10-01T00:00:00Z'),
      task(3, 'medium', '2026-10-01T00:00:00Z'),
    ]);
    expect(sorted.map((t) => t.priority)).toEqual(['high', 'medium', 'low']);
  });

  it('puts newer tasks first within the same priority', () => {
    const sorted = sortByPriority([task(1, 'high', '2026-10-01T00:00:00Z'), task(2, 'high', '2026-10-02T00:00:00Z')]);
    expect(sorted.map((t) => t.id)).toEqual([2, 1]);
  });

  it('does not mutate the input array', () => {
    const input = [task(1, 'low', '2026-10-01T00:00:00Z'), task(2, 'high', '2026-10-01T00:00:00Z')];
    sortByPriority(input);
    expect(input.map((t) => t.id)).toEqual([1, 2]);
  });
});
