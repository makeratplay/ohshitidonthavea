import { formatDeployedLocal } from './deploy-info';

test('formats a deploy timestamp the way the version page shows it', () => {
  const formatted = formatDeployedLocal('2026-12-07T00:15:09.174Z');
  expect(formatted).toMatch(/^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}, 2026 at \d{1,2}:\d{2} (AM|PM)$/);
  if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'America/Chicago') {
    expect(formatted).toBe('Sun, Dec 6, 2026 at 6:15 PM');
  }
});
