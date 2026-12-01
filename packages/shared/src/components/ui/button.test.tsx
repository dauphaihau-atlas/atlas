import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import { Button } from './button';

describe('Button', () => {
  it('renders children and applies variant classes', () => {
    renderWithProviders(<Button>Explore</Button>);

    const button = screen.getByRole('button', { name: 'Explore' });

    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('bg-primary');
  });
});
