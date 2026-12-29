import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContributionNote } from '../ContributionNote/ContributionNote';

test('asks for the missing thing before pinning a blank note', async () => {
  const user = userEvent.setup();
  render(
    <ContributionNote
      open
      onOpen={() => undefined}
      onClose={() => undefined}
      onPinned={() => undefined}
      onPending={() => undefined}
    />,
  );
  expect(screen.getByLabelText(/A little context/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Pin it' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Give the missing thing a few letters at least.');
});
