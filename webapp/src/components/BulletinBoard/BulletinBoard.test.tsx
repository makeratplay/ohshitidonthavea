import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Contribution } from '@shared/types';
import { BulletinBoard } from './BulletinBoard';

beforeEach(() => {
  HTMLElement.prototype.setPointerCapture = () => undefined;
  HTMLElement.prototype.releasePointerCapture = () => undefined;
});

function note(id: string, phrase: string): Contribution {
  return {
    id,
    phrase,
    authorName: 'Sam',
    createdAt: '2026-12-21T21:44:00.000Z',
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
  };
}

function slotFor(id: string): HTMLElement {
  const card = document.getElementById(`note-${id}`);
  if (!card?.parentElement) throw new Error(`Missing note ${id}`);
  return card.parentElement;
}

function renderBoard(items: Contribution[], status: 'loading' | 'ready' | 'error' = 'ready') {
  return render(
    <BulletinBoard
      items={items}
      status={status}
      error=""
      hasMore={false}
      loadingMore={false}
      highlightId={null}
      composerOpen={false}
      pendingFlight={null}
      disclaimer={<p>Disclaimer</p>}
      hero={<h1>Hero</h1>}
      onRetry={() => undefined}
      onLoadMore={() => undefined}
      onReact={() => undefined}
      onFlightDone={() => undefined}
    />,
  );
}

test('the loading board shows no note cards until notes arrive', () => {
  renderBoard([], 'loading');
  expect(screen.getByText('Reading the notes…')).toBeInTheDocument();
  expect(document.querySelectorAll('.note')).toHaveLength(0);
});

test('a note card shows the visitor location with the name', () => {
  renderBoard([{ ...note('note-place', 'socket set'), location: 'Austin, TX' }]);
  expect(screen.getByText('— Sam')).toBeInTheDocument();
  expect(screen.getByText('Austin, TX')).toBeInTheDocument();
});

test('clicking a note brings it above the other notes', async () => {
  const user = userEvent.setup();
  renderBoard([
    note('note-under', 'socket set'),
    note('note-over', 'shop rag'),
  ]);

  const under = slotFor('note-under');
  const over = slotFor('note-over');
  expect(under.style.zIndex).toBe('');
  expect(over.style.zIndex).toBe('');

  await user.click(screen.getByRole('heading', { name: 'socket set' }));
  expect(Number(under.style.zIndex)).toBeGreaterThan(Number(over.style.zIndex || 0));

  await user.click(screen.getByRole('heading', { name: 'shop rag' }));
  expect(Number(over.style.zIndex)).toBeGreaterThan(Number(under.style.zIndex));
});
