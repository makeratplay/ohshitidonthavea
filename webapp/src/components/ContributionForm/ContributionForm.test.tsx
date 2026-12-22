import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContributionForm } from './ContributionForm';

test('asks for the missing thing before pinning a blank note', async () => {
  const user = userEvent.setup();
  render(<ContributionForm onPinned={() => undefined} />);
  await user.click(screen.getByRole('button', { name: 'Pin it to the board' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Give the missing thing a few letters at least.');
});
