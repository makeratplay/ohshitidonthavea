import { render, screen } from '@testing-library/react';
import { VersionPage } from './VersionPage';

test('shows frontend and backend deploy details without a board nav', async () => {
  render(<VersionPage />);
  expect(screen.getByRole('heading', { name: 'Version' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Frontend deploy' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Backend deploy' })).toBeInTheDocument();
  expect(screen.getAllByText(/Environment /).length).toBeGreaterThan(1);
  expect(screen.getAllByText(/Git SHA /).length).toBeGreaterThan(1);
  expect(screen.getAllByText('Deployed').length).toBeGreaterThan(1);
  expect(screen.queryByRole('link', { name: /version/i })).not.toBeInTheDocument();
});
