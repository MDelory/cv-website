import { describe, it, expect, vi, afterEach } from 'vitest';
import {
    sanitizePdfText,
    loadImageAsDataUrl,
    buildCVPdfDocument,
    generateAndDownloadCVPdf,
} from '../pdfGenerator';

describe('pdfGenerator utility (ATS vector PDF)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('sanitizes non-WinAnsi Unicode characters for clean ATS extraction', () => {
        expect(sanitizePdfText('Java 8 → 25 — « l’œuvre… »')).toBe('Java 8 à 25 - « l\'oeuvre... »');
        expect(sanitizePdfText('Œuvre “test” – OK')).toBe('OEuvre "test" - OK');
        expect(sanitizePdfText()).toBe('');
    });

    it('generates a multi-page native vector PDF with selectable text and links', () => {
        const pdf = buildCVPdfDocument();
        expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(2);

        const rawPdf = pdf.output('datauristring');
        expect(rawPdf.startsWith('data:application/pdf')).toBe(true);
    });

    it('renders portrait image when portraitDataUrl is provided and handles custom data without optional sections', () => {
        const fakeDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';

        const pdf = buildCVPdfDocument({
            portraitDataUrl: fakeDataUrl,
            data: {
                personalInfo: {
                    firstName: 'Martin',
                    lastName: 'Delory',
                    title: 'Développeur Senior Full-Stack',
                    email: 'delorymartin@gmail.com',
                    location: 'Lille',
                    mobility: 'Permis B',
                    linkedin: 'linkedin.com/in/martin-delory',
                    github: 'github.com/MDelory',
                },
                age: 33,
                profileSummary: {
                    full: (age) => `Profil complet ${age} ans`,
                },
                skillCategories: [
                    {
                        id: 'backend',
                        title: 'Backend',
                        skills: ['Java', 'Spring Boot'],
                    },
                ],
                experiences: [
                    {
                        id: 'exp-1',
                        title: 'Lead Dev',
                        company: 'SoloCorp',
                        client: null,
                        startDate: '2024-01-01',
                        endDate: '',
                        description: '',
                        envTechnique: '',
                        bullets: [],
                    },
                ],
                education: [],
                sideProjects: [],
                hobbies: [],
            },
        });

        expect(pdf.getNumberOfPages()).toBe(1);
    });

    it('returns data URL immediately when already a data:image/ string', async () => {
        const dataUrl = 'data:image/jpeg;base64,abc123';
        await expect(loadImageAsDataUrl(dataUrl)).resolves.toBe(dataUrl);
    });

    it('returns null when image src is empty or fails to load', async () => {
        await expect(loadImageAsDataUrl(null)).resolves.toBeNull();

        const OriginalImage = globalThis.Image;
        class ErrorImage {
            set src(_) {
                setTimeout(() => this.onerror?.(), 0);
            }
        }
        globalThis.Image = ErrorImage;
        try {
            await expect(loadImageAsDataUrl('/broken.jpg')).resolves.toBeNull();
        } finally {
            globalThis.Image = OriginalImage;
        }
    });

    it('loads image via canvas into JPEG data URL when browser Image loads', async () => {
        const OriginalImage = globalThis.Image;
        const mockCtx = {
            fillStyle: '',
            fillRect: vi.fn(),
            drawImage: vi.fn(),
        };
        const origCreateElement = document.createElement.bind(document);
        vi.spyOn(document, 'createElement').mockImplementation((tag, opts) => {
            const el = origCreateElement(tag, opts);
            if (tag === 'canvas') {
                el.getContext = () => mockCtx;
                el.toDataURL = () => 'data:image/jpeg;base64,encoded';
            }
            return el;
        });

        class SuccessImage {
            naturalWidth = 856;
            naturalHeight = 1200;
            set src(_) {
                setTimeout(() => this.onload?.(), 0);
            }
        }
        globalThis.Image = SuccessImage;
        try {
            const result = await loadImageAsDataUrl('/portrait.jpg');
            expect(result).toBe('data:image/jpeg;base64,encoded');
            expect(mockCtx.drawImage).toHaveBeenCalledTimes(1);
        } finally {
            globalThis.Image = OriginalImage;
        }
    });

    it('returns null when canvas 2d context is unavailable', async () => {
        const OriginalImage = globalThis.Image;
        const origCreateElement = document.createElement.bind(document);
        vi.spyOn(document, 'createElement').mockImplementation((tag, opts) => {
            const el = origCreateElement(tag, opts);
            if (tag === 'canvas') {
                el.getContext = () => null;
            }
            return el;
        });

        class SuccessImage {
            naturalWidth = 856;
            naturalHeight = 1200;
            set src(_) {
                setTimeout(() => this.onload?.(), 0);
            }
        }
        globalThis.Image = SuccessImage;
        try {
            await expect(loadImageAsDataUrl('/portrait.jpg')).resolves.toBeNull();
        } finally {
            globalThis.Image = OriginalImage;
        }
    });

    it('generates and saves the PDF via generateAndDownloadCVPdf', async () => {
        const saveSpy = vi.fn();
        const OriginalImage = globalThis.Image;
        class ErrorImage {
            set src(_) {
                setTimeout(() => this.onerror?.(), 0);
            }
        }
        globalThis.Image = ErrorImage;
        try {
            const pdf = await generateAndDownloadCVPdf('CV_Test.pdf', saveSpy);
            expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(2);
            expect(saveSpy).toHaveBeenCalledWith(pdf, 'CV_Test.pdf');
        } finally {
            globalThis.Image = OriginalImage;
        }
    });
});
