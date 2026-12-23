import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { db } from '../db/database';
import App from '../App';

describe('LifeCraft App Integration Flows', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('loads dashboard with seeded habits, toggles a boolean habit, and updates Discipline Score', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Reading Books')).toBeInTheDocument();
      expect(screen.getByText('Porn-Free Day')).toBeInTheDocument();
      expect(screen.getByText('Not tracked yet')).toBeInTheDocument();
    });

    const markButtons = screen.getAllByRole('button', { name: /Mark Completed/i });
    await user.click(markButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText('Not tracked yet')).not.toBeInTheDocument();
      expect(screen.getByText(/\/100/)).toBeInTheDocument();
    });
  });

  it('masks sensitive habit names when Discreet Mode is toggled on', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Porn-Free Day')).toBeInTheDocument();
    });

    const discreetToggle = screen.getByRole('button', { name: /Standard/i });
    await user.click(discreetToggle);

    await waitFor(() => {
      expect(screen.queryByText('Porn-Free Day')).not.toBeInTheDocument();
      expect(screen.getByText('Digital Focus & Impulse Control')).toBeInTheDocument();
    });
  });

  it('navigates to Daily Journal, saves an entry, and persists it in IndexedDB', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Reading Books')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Daily Journal/i }));

    const accomplishedBox = await screen.findByPlaceholderText(/List your completed habits/i);
    await user.type(accomplishedBox, 'Finished 20 pages and 1h workout');
    await user.click(screen.getByRole('button', { name: /Save Journal Entry/i }));

    await waitFor(async () => {
      const saved = await db.journalEntries.toArray();
      expect(saved).toHaveLength(1);
      expect(saved[0].accomplished).toBe('Finished 20 pages and 1h workout');
    });
  });
});
