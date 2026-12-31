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
  expect(screen.getByLabelText(/Your location, optional/)).toBeInTheDocument();
  expect(screen.getByText(/Country, state, city/)).toBeInTheDocument();
  expect(screen.getByLabelText(/Tony's Acme Supply Co videos/)).toBeInTheDocument();
  expect(screen.getByLabelText(/Maker At Play website\/video/)).toBeInTheDocument();
  expect(screen.getByLabelText(/^Other$/)).toBeInTheDocument();
  expect(screen.queryByLabelText(/Where did you find it/)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/A little context/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Pin it to the board/i })).toBeDisabled();
  await user.type(screen.getByLabelText(/The missing thing/), 'x');
  await user.click(screen.getByRole('button', { name: /Pin it to the board/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('Give the missing thing a few letters at least.');
});

test('asks for a typed answer when Other is chosen for discovery', async () => {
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
  await user.click(screen.getByLabelText(/^Other$/));
  expect(screen.getByLabelText(/Where did you find it/)).toBeInTheDocument();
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
