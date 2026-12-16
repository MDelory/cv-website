import { describe, it, expect } from 'vitest';
import { personalInfo, getAge, profileSummary, heroHighlights, skillCategories, experiences, education, hobbies, sideProjects } from '../cvData';

describe('cvData module', () => {
  it('should export valid personalInfo oriented Full-Stack & Architecture', () => {
    expect(personalInfo.firstName).toBe('Martin');
    expect(personalInfo.lastName).toBe('Delory');
    expect(personalInfo.title).toMatch(/Full-Stack/i);
    expect(personalInfo.title).toMatch(/Architecture/i);
    expect(personalInfo.email).toBeDefined();
    expect(personalInfo.birthDate).toBe('1993-08-12');
  });

  it('should calculate age via getAge()', () => {
    const age = getAge();
    expect(typeof age).toBe('number');
    expect(age).toBeGreaterThan(25);
  });

  it('should generate profileSummary short and full text with given age, Architecture and Full-Stack', () => {
    const shortText = profileSummary.short(32);
    expect(shortText).toContain('32 ans');
    expect(shortText).toContain('Full-Stack');
    expect(shortText).toContain('conception');

    const fullText = profileSummary.full(32);
    expect(fullText).toContain('32 ans');
    expect(fullText).toContain('Spring Boot 3');
    expect(fullText).toContain('Leroy Merlin');
  });

  it('should export heroHighlights metrics focused on architecture and delivery', () => {
    expect(Array.isArray(heroHighlights)).toBe(true);
    expect(heroHighlights.length).toBe(4);
    const ids = heroHighlights.map(h => h.id);
    expect(ids).toContain('architecture');
    expect(ids).toContain('fullstack');
    expect(ids).toContain('delivery');
  });

  it('should contain skillCategories including Full-Stack and IA categories', () => {
    expect(Array.isArray(skillCategories)).toBe(true);
    expect(skillCategories.length).toBe(4);
    const ids = skillCategories.map(c => c.id);
    expect(ids).toContain('fullstack');
    expect(ids).toContain('ai');
    expect(ids).toContain('database');
    expect(ids).toContain('devops');

    skillCategories.forEach(category => {
      expect(category.id).toBeDefined();
      expect(category.title).toBeDefined();
      expect(category.pdfLabel).toBeDefined();
      expect(Array.isArray(category.skills)).toBe(true);
      expect(category.skills.length).toBeGreaterThan(0);
    });
  });

  it('should contain experiences with required properties and sorted by startDate descending', () => {
    expect(Array.isArray(experiences)).toBe(true);
    expect(experiences.length).toBeGreaterThan(0);
    experiences.forEach(exp => {
      expect(exp.id).toBeDefined();
      expect(exp.title).toBeDefined();
      expect(exp.startDate).toBeDefined();
    });

    for (let i = 0; i < experiences.length - 1; i++) {
      const currentStart = new Date(experiences[i].startDate).getTime();
      const nextStart = new Date(experiences[i + 1].startDate).getTime();
      expect(currentStart).toBeGreaterThanOrEqual(nextStart);
    }

    const leroyMerlin = experiences.find(e => e.id === 'leroymerlin');
    expect(leroyMerlin).toBeDefined();
    expect(leroyMerlin.envTechnique).toContain('IA');
  });

  it('should contain education items', () => {
    expect(Array.isArray(education)).toBe(true);
    expect(education.length).toBeGreaterThan(0);
    education.forEach(edu => {
      expect(edu.id).toBeDefined();
      expect(edu.title).toBeDefined();
    });
  });

  it('should export hobbies containing Sport, Cuisine, and Échecs', () => {
    expect(Array.isArray(hobbies)).toBe(true);
    expect(hobbies.length).toBe(3);
    const names = hobbies.map(h => h.name);
    expect(names).toContain('Sport');
    expect(names).toContain('Cuisine');
    expect(names).toContain('Échecs');
    hobbies.forEach(hobby => {
      expect(hobby.id).toBeDefined();
      expect(hobby.icon).toBeDefined();
    });
  });

  it('should export sideProjects with required items and properties', () => {
    expect(Array.isArray(sideProjects)).toBe(true);
    expect(sideProjects.length).toBe(3);
    const titles = sideProjects.map(p => p.title);
    expect(titles).toContain('docGenerator');
    expect(titles).toContain('BriefMe');
    expect(titles).toContain('Site CV (Version React)');

    sideProjects.forEach(project => {
      expect(project.id).toBeDefined();
      expect(project.title).toBeDefined();
      expect(project.stack).toBeDefined();
      expect(project.description).toBeDefined();
    });
  });
});
