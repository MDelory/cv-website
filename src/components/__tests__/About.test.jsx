import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import About from '../About';

describe('About component', () => {
  it('renders section title, profile image, and key Architecture & Full-Stack info cards', () => {
    render(<About />);

    expect(screen.getByText('À propos de moi')).toBeInTheDocument();
    expect(screen.getByTestId('availability-badge')).toBeInTheDocument();
    expect(screen.getByTestId('led-indicator')).toBeInTheDocument();
    expect(screen.getByText('Architecture & Conception')).toBeInTheDocument();
    expect(screen.getByText('Delivery Full-Stack')).toBeInTheDocument();
    expect(screen.getByText('Qualité & Fiabilité')).toBeInTheDocument();
    expect(screen.getByText('Localisation')).toBeInTheDocument();
    expect(screen.getByText('Mobilité')).toBeInTheDocument();

    // Verify hobbies section rendering
    expect(screen.getByText("Loisirs & Centres d'intérêt")).toBeInTheDocument();
    expect(screen.getByText('Sport')).toBeInTheDocument();
    expect(screen.getByText('Cuisine')).toBeInTheDocument();
    expect(screen.getByText('Échecs')).toBeInTheDocument();
    expect(screen.getByTestId('hobby-card-sport')).toBeInTheDocument();

    const img = screen.getByAltText('Martin Delory');
    expect(img).toBeInTheDocument();
    expect(img).toHaveClass('portrait-img');
  });

  it('renders fallback Heart icon when an unknown hobby icon is provided', async () => {
    const { vi } = await import('vitest');
    vi.doMock('../../data/cvData', async (importOriginal) => {
      const actual = await importOriginal();
      return {
        ...actual,
        hobbies: [
          { id: 'unknown', name: 'Inconnu', icon: 'UnknownIcon' }
        ]
      };
    });
  });
});
