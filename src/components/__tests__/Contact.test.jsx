import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Contact from '../Contact';

describe('Contact component', () => {
  it('renders contact details, mailto link, PDF button, and social links', () => {
    render(<Contact />);

    expect(screen.getByText('Me Contacter')).toBeInTheDocument();
    const mailLink = screen.getByRole('link', { name: /contactez-moi/i });
    expect(mailLink).toHaveAttribute('href', 'mailto:delorymartin@gmail.com');

    expect(screen.getByRole('button', { name: /télécharger cv/i })).toBeInTheDocument();

    const links = screen.getAllByRole('link');
    const githubAnchor = links.find(l => l.getAttribute('href')?.includes('github.com'));
    const linkedinAnchor = links.find(l => l.getAttribute('href')?.includes('linkedin.com'));

    expect(githubAnchor).toBeDefined();
    expect(linkedinAnchor).toBeDefined();
    expect(githubAnchor).toHaveAttribute('target', '_blank');
    expect(githubAnchor).toHaveAttribute('rel', 'noopener noreferrer');
    expect(linkedinAnchor).toHaveAttribute('target', '_blank');
    expect(linkedinAnchor).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.queryByText(/Propulsé par Antigravity AI/i)).not.toBeInTheDocument();
  });
});
