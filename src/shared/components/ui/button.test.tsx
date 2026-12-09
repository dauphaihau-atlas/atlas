import { render, screen } from '@testing-library/react';

import { Button } from './button';

describe('Button', () => {
  it('renders children and applies variant classes', () => {
    render(<Button>Explore</Button>);

    const button = screen.getByRole('button', { name: 'Explore' });

    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('bg-primary');
  });
});
