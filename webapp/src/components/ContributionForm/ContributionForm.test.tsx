import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContributionNote } from '../ContributionNote/ContributionNote';

test('asks for the missing thing before pinning a blank note', async () => {
  const user = userEvent.setup();
  render(
    <ContributionNote
      open
      onClose={() => undefined}
      onOptimistic={() => undefined}
      onPinned={() => undefined}
      onFailed={() => undefined}
      onPending={() => undefined}
    />,
  );
  expect(screen.getByLabelText(/The missing thing/)).toBeInTheDocument();
  expect(screen.getByLabelText(/Your name, optional/)).toBeInTheDocument();
  expect(screen.queryByLabelText(/A little context/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Pin it to the board/i })).toBeDisabled();
  await user.type(screen.getByLabelText(/The missing thing/), 'x');
  await user.click(screen.getByRole('button', { name: /Pin it to the board/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('Give the missing thing a few letters at least.');
});

test('keeps a draft and chosen paper after the dialog is closed', async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <ContributionNote
      open
      onClose={() => undefined}
      onOptimistic={() => undefined}
      onPinned={() => undefined}
      onFailed={() => undefined}
      onPending={() => undefined}
    />,
  );
  await user.type(screen.getByLabelText(/The missing thing/), 'plan B');
  await user.click(screen.getByLabelText(/Kraft paper/i));
  rerender(
    <ContributionNote
      open={false}
      onClose={() => undefined}
      onOptimistic={() => undefined}
      onPinned={() => undefined}
      onFailed={() => undefined}
      onPending={() => undefined}
    />,
  );
  rerender(
    <ContributionNote
      open
      onClose={() => undefined}
      onOptimistic={() => undefined}
      onPinned={() => undefined}
      onFailed={() => undefined}
      onPending={() => undefined}
    />,
  );
  expect(screen.getByLabelText(/The missing thing/)).toHaveValue('plan B');
  expect(screen.getByLabelText(/Kraft paper/i)).toBeChecked();
});
