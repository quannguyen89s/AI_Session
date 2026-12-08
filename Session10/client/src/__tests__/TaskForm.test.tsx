import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskForm } from '../TaskForm';

function renderForm() {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(<TaskForm editingTask={null} onSubmit={onSubmit} onCancelEdit={() => {}} />);
  return { onSubmit, user: userEvent.setup() };
}

describe('TaskForm', () => {
  it('shows "Title is required" and does not submit an empty title', async () => {
    const { onSubmit, user } = renderForm();
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not submit a title longer than 80 characters', async () => {
    const { onSubmit, user } = renderForm();
    await user.type(screen.getByLabelText('Title *'), 'x'.repeat(81));
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Title must be at most 80 characters');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the entered values and clears the form', async () => {
    const { onSubmit, user } = renderForm();
    await user.type(screen.getByLabelText('Title *'), 'Write PRD draft');
    await user.type(screen.getByLabelText('Assignee'), 'Lan');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Write PRD draft', assignee: 'Lan' }));
    expect(screen.getByLabelText('Title *')).toHaveValue('');
  });
});
