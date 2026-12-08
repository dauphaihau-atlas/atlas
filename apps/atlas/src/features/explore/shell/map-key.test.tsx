import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';

import messages from '../../../../messages/en.json';

import { MapKey } from './map-key';

function renderMapKey(journeySelected = false) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <MapKey journeySelected={journeySelected} />
    </NextIntlClientProvider>,
  );
}

describe('MapKey', () => {
  test('expands the legend and collapses on Escape', async () => {
    const user = userEvent.setup();

    renderMapKey();

    const toggle = screen.getByRole('button', { name: 'Map key' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Not established')).toBeInTheDocument();
    expect(screen.getByText('Color on each point shows location confidence.'))
      .toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  test('explains journey numbering only when a journey is selected', async () => {
    const user = userEvent.setup();
    const { unmount } = renderMapKey();

    await user.click(screen.getByRole('button', { name: 'Map key' }));

    expect(screen.queryByText(/Journey stops are numbered/)).not.toBeInTheDocument();

    unmount();
    renderMapKey(true);
    await user.click(screen.getByRole('button', { name: 'Map key' }));

    expect(screen.getByText(/Journey stops are numbered/)).toBeInTheDocument();
  });
});
