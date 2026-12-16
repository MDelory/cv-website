import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Hero from '../Hero';
import { personalInfo, heroHighlights } from '../../data/cvData';

describe('Hero component', () => {
  it('renders title, name, highlights and action elements', () => {
    render(<Hero />);

    expect(screen.getByText(/Martin/i)).toBeInTheDocument();
    expect(screen.getByText(/Delory/i)).toBeInTheDocument();
    expect(screen.getByText(personalInfo.title)).toBeInTheDocument();
    expect(screen.getByText('Synthèse du profil')).toBeInTheDocument();
    expect(screen.getByText('Mission en cours')).toBeInTheDocument();

    heroHighlights.forEach((item) => {
      expect(screen.getAllByText(item.value)[0]).toBeInTheDocument();
    });

    const pdfButton = screen.getAllByRole('button', { name: /télécharger cv/i })[0];
    expect(pdfButton).toBeInTheDocument();

    const contactLink = screen.getByRole('link', { name: /discuter d'une mission/i });
    expect(contactLink).toHaveAttribute('href', '#contact');

    const scrollLink = screen.getByLabelText(/faire défiler vers le bas/i);
    expect(scrollLink).toHaveAttribute('href', '#about');
  });
});
