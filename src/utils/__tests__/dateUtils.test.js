import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calculateAge, calculateDuration, getAvailabilityStatus, sortByStartDateDesc, isMissionOngoing } from '../dateUtils';

describe('dateUtils', () => {
  describe('calculateAge', () => {
    beforeEach(() => {
      // Mock system time to 2026-08-03
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-08-03T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should calculate correct age when birthday has already passed this year', () => {
      // Born on Aug 12, 1993 -> birthday passed Aug 12 in 2025, but for Aug 3 2026, birthday is Aug 12 1993
      // On Aug 3, 2026: 2026 - 1993 = 33, but Aug 12 hasn't occurred yet in 2026! So age is 32.
      expect(calculateAge('1993-08-12')).toBe(32);
    });

    it('should calculate correct age when birthday was earlier this year', () => {
      // Born on Jan 15, 1990 -> on Aug 3, 2026 age is 36
      expect(calculateAge('1990-01-15')).toBe(36);
    });

    it('should calculate correct age when birthday is today', () => {
      // Born on Aug 3, 1990 -> on Aug 3, 2026 age is 36
      expect(calculateAge('1990-08-03')).toBe(36);
    });

    it('should subtract 1 year if birthday is later this month', () => {
      // Born on Aug 20, 1990 -> on Aug 3, 2026 age is 35
      expect(calculateAge('1990-08-20')).toBe(35);
    });

    it('should subtract 1 year if birthday is in a future month of the year', () => {
      // Born on Dec 10, 1990 -> on Aug 3, 2026 age is 35
      expect(calculateAge('1990-12-10')).toBe(35);
    });

    it('should handle empty, null or invalid date strings safely', () => {
      expect(calculateAge('')).toBe(0);
      expect(calculateAge(null)).toBe(0);
      expect(calculateAge('invalid-date')).toBe(0);
      expect(calculateAge('2099-01-01')).toBe(0);
    });
  });

  describe('calculateDuration', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-08-03T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return months only when years === 0', () => {
      expect(calculateDuration('2026-02-01', '2026-08-01')).toBe('6 mois');
    });

    it('should return singular year when years === 1 and months === 0', () => {
      expect(calculateDuration('2025-08-01', '2026-08-01')).toBe('1 an');
    });

    it('should return plural years when years > 1 and months === 0', () => {
      expect(calculateDuration('2024-08-01', '2026-08-01')).toBe('2 ans');
    });

    it('should handle negative month difference adjusting years', () => {
      // Jan 2024 to Aug 2026 -> 2 ans, 7 mois
      expect(calculateDuration('2024-01-01', '2026-08-01')).toBe('2 ans, 7 mois');
      // Nov 2024 to Feb 2026 -> 1 an, 3 mois
      expect(calculateDuration('2024-11-01', '2026-02-01')).toBe('1 an, 3 mois');
    });

    it('should calculate duration up to current date if endDate is omitted', () => {
      // System time is 2026-08-03. Start date 2024-02-11 -> 2 ans, 6 mois
      const result = calculateDuration('2024-02-11');
      expect(result).toBe('2 ans, 6 mois');
    });

    it('should handle invalid or empty dates gracefully', () => {
      expect(calculateDuration('')).toBe('');
      expect(calculateDuration('invalid')).toBe('');
      expect(calculateDuration('2026-01-01', 'invalid')).toBe('');
      expect(calculateDuration('2030-01-01', '2026-01-01')).toBe('0 mois');
    });
  });

  describe('getAvailabilityStatus', () => {
    const fixedNow = new Date('2026-08-18T12:00:00Z');

    it('should return red (Indisponible) if the latest experience has no end date', () => {
      const mockExperiences = [
        { startDate: '2024-02-11', endDate: null },
        { startDate: '2022-02-01', endDate: '2024-02-10' }
      ];
      const result = getAvailabilityStatus(mockExperiences, fixedNow);
      expect(result.color).toBe('red');
      expect(result.status).toBe('unavailable');
      expect(result.label).toBe('Indisponible');
    });

    it('should return orange (Disponible à partir du...) if latest experience end date is in the future', () => {
      const mockExperiences = [
        { startDate: '2025-01-01', endDate: '2026-10-31' },
        { startDate: '2022-02-01', endDate: '2024-12-31' }
      ];
      const result = getAvailabilityStatus(mockExperiences, fixedNow);
      expect(result.color).toBe('orange');
      expect(result.status).toBe('available_from');
      expect(result.label).toContain('Disponible à partir du 31 octobre 2026');
    });

    it('should return green (Disponible) if latest experience end date is past or present', () => {
      const mockExperiences = [
        { startDate: '2024-01-01', endDate: '2026-06-30' }
      ];
      const result = getAvailabilityStatus(mockExperiences, fixedNow);
      expect(result.color).toBe('green');
      expect(result.status).toBe('available');
      expect(result.label).toBe('Disponible');
    });

    it('should return default green available if experiences list is empty', () => {
      const result = getAvailabilityStatus([], fixedNow);
      expect(result.color).toBe('green');
      expect(result.label).toBe('Disponible');
    });
  });

  describe('sortByStartDateDesc', () => {
    it('should sort experiences from most recent to least recent by startDate', () => {
      const items = [
        { id: 'exp1', startDate: '2018-01-01' },
        { id: 'exp2', startDate: '2024-02-11' },
        { id: 'exp3', startDate: '2016-04-01' },
        { id: 'exp4', startDate: '2026-10-01' },
      ];
      const sorted = sortByStartDateDesc(items);
      expect(sorted.map(s => s.id)).toEqual(['exp4', 'exp2', 'exp1', 'exp3']);
    });

    it('should handle empty or null array safely', () => {
      expect(sortByStartDateDesc([])).toEqual([]);
      expect(sortByStartDateDesc(null)).toEqual([]);
      expect(sortByStartDateDesc(undefined)).toEqual([]);
    });

    it('should not mutate the original array', () => {
      const items = [
        { id: 'exp1', startDate: '2018-01-01' },
        { id: 'exp2', startDate: '2024-02-11' },
      ];
      const copy = [...items];
      sortByStartDateDesc(items);
      expect(items).toEqual(copy);
    });
  });

  describe('isMissionOngoing', () => {
    const fixedNow = new Date('2026-08-03T12:00:00Z');

    it('returns false when experience is null or undefined', () => {
      expect(isMissionOngoing(null, fixedNow)).toBe(false);
      expect(isMissionOngoing(undefined, fixedNow)).toBe(false);
    });

    it('returns true when endDate is empty or null', () => {
      expect(isMissionOngoing({ startDate: '2026-01-01', endDate: '' }, fixedNow)).toBe(true);
      expect(isMissionOngoing({ startDate: '2026-01-01', endDate: null }, fixedNow)).toBe(true);
    });

    it('returns true when endDate is in the future', () => {
      expect(isMissionOngoing({ startDate: '2026-01-01', endDate: '2026-12-31' }, fixedNow)).toBe(true);
    });

    it('returns false when endDate is in the past', () => {
      expect(isMissionOngoing({ startDate: '2024-01-01', endDate: '2026-06-30' }, fixedNow)).toBe(false);
    });
  });
});


