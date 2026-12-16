import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Skills from '../Skills';

const mockCvData = vi.hoisted(() => ({
  skillCategories: [
    { id: 'fullstack', title: 'Architecture & Full-Stack', skills: ['Java', 'Vue.js'] },
    { id: 'ai', title: 'IA & Ingénierie Augmentée', badge: 'Pratique quotidienne', skills: ['Agents IA'] },
    { id: 'database', title: 'Bases de données', skills: ['PostgreSQL'] },
    { id: 'devops', title: 'DevOps & Outils', skills: ['Docker'] },
    { id: 'custom_unknown', title: 'Autres Compétences', skills: ['Git'] },
  ],
}));

vi.mock('../../data/cvData', () => mockCvData);

describe('Skills component', () => {
  it('renders technical skill categories including AI pillar, badge and fallback icon', () => {
    render(<Skills />);

    expect(screen.getByText('Compétences Techniques')).toBeInTheDocument();
    expect(screen.getByText('Architecture & Full-Stack')).toBeInTheDocument();
    expect(screen.getByText('IA & Ingénierie Augmentée')).toBeInTheDocument();
    expect(screen.getByText('Pratique quotidienne')).toBeInTheDocument();
    expect(screen.getByText('Bases de données')).toBeInTheDocument();
    expect(screen.getByText('DevOps & Outils')).toBeInTheDocument();
    expect(screen.getByText('Autres Compétences')).toBeInTheDocument();
  });
});
