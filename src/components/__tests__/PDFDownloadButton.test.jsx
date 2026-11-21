import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import PDFDownloadButton from '../PDFDownloadButton';

const mockSave = vi.fn();
const mockAddImage = vi.fn();
const mockAddPage = vi.fn();

vi.mock('html2canvas', () => ({
  default: vi.fn(function () {
    return Promise.resolve({
      width: 794,
      height: 1123,
      toDataURL: function () {
        return 'data:image/jpeg;base64,mockdata';
      },
    });
  }),
}));

vi.mock('jspdf', () => ({
  jsPDF: function () {
    return {
      internal: {
        pageSize: {
          getWidth: function () { return 210; },
          getHeight: function () { return 297; },
        },
      },
      addImage: mockAddImage,
      addPage: mockAddPage,
      save: mockSave,
    };
  },
}));

describe('PDFDownloadButton component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('renders primary variant by default', () => {
    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });
    expect(button).toBeInTheDocument();
  });

  it('renders nav variant when variant="nav"', () => {
    render(<PDFDownloadButton variant="nav" />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });
    expect(button).toBeInTheDocument();
  });

  it('handles mouse enter and mouse leave events on primary variant', () => {
    render(<PDFDownloadButton variant="primary" />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.mouseEnter(button);
    fireEvent.mouseLeave(button);
  });

  it('handles mouse enter and mouse leave events on nav variant', () => {
    render(<PDFDownloadButton variant="nav" />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.mouseEnter(button);
    fireEvent.mouseLeave(button);
  });

  it('does not fire click action when already loading', async () => {
    const template = document.createElement('div');
    template.id = 'cv-pdf-template';
    document.body.appendChild(template);

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    // First click starts loading
    fireEvent.click(button);
    // Second click while loading should be a no-op
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledTimes(1);
    }, { timeout: 3000 });
  });

  it('shows error alert if template element is missing when clicked', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled();
      expect(alertSpy).toHaveBeenCalledWith(
        expect.stringContaining('Une erreur est survenue')
      );
    });
  });

  it('generates and downloads single-page PDF when template fits in 1 A4 page', async () => {
    const template = document.createElement('div');
    template.id = 'cv-pdf-template';
    document.body.appendChild(template);

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledWith('CV_Martin_Delory_Java_Backend.pdf');
    }, { timeout: 3000 });

    expect(mockAddPage).not.toHaveBeenCalled();
    expect(mockAddImage).toHaveBeenCalledTimes(1);
    expect(mockAddImage).toHaveBeenCalledWith(
      'data:image/jpeg;base64,mockdata',
      'JPEG',
      0,
      0,
      210,
      297
    );
  });

  it('splits tall fallback canvas across multiple A4 pages at full readable width', async () => {
    const html2canvasMock = (await import('html2canvas')).default;
    html2canvasMock.mockImplementationOnce(() =>
      Promise.resolve({
        width: 794,
        height: 2500,
        toDataURL: () => 'data:image/jpeg;base64,mockdata',
      })
    );

    const template = document.createElement('div');
    template.id = 'cv-pdf-template';
    document.body.appendChild(template);

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledWith('CV_Martin_Delory_Java_Backend.pdf');
    }, { timeout: 3000 });

    // 2500px tall at 794px width spans 3 A4 pages (2500 / 1123 = 2.22 pages)
    expect(mockAddPage).toHaveBeenCalledTimes(2);
    expect(mockAddImage).toHaveBeenCalledTimes(3);
    // Every page uses full A4 width (210mm) instead of shrinking
    for (const call of mockAddImage.mock.calls) {
      expect(call[2]).toBe(0);
      expect(call[4]).toBe(210);
    }
  });

  it('slices tall canvas via 2D canvas context when available', async () => {
    const html2canvasMock = (await import('html2canvas')).default;
    html2canvasMock.mockImplementationOnce(() =>
      Promise.resolve({
        width: 794,
        height: 2300,
        getContext: () => ({}),
        toDataURL: () => 'data:image/jpeg;base64,mockdata',
      })
    );

    const mockCtx = {
      fillStyle: '',
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    };
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName, options) => {
      const el = origCreateElement(tagName, options);
      if (tagName === 'canvas') {
        el.getContext = () => mockCtx;
        el.toDataURL = () => 'data:image/jpeg;base64,sliced';
      }
      return el;
    });

    const template = document.createElement('div');
    template.id = 'cv-pdf-template';
    document.body.appendChild(template);

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledWith('CV_Martin_Delory_Java_Backend.pdf');
    }, { timeout: 3000 });

    expect(mockCtx.drawImage).toHaveBeenCalledTimes(3);
    expect(mockAddPage).toHaveBeenCalledTimes(2);
    expect(mockAddImage).toHaveBeenCalledTimes(3);
  });

  it('paginates [data-pdf-block] elements across multiple pages with continuation heading and footer', async () => {
    const html2canvasMock = (await import('html2canvas')).default;

    const template = document.createElement('div');
    template.id = 'cv-pdf-template';
    template.dataset.pdfFooterLabel = 'Martin Delory — CV';

    const block1 = document.createElement('div');
    block1.dataset.pdfBlock = 'header';
    block1.textContent = 'Header';

    const block2 = document.createElement('div');
    block2.dataset.pdfBlock = 'experience-1';
    block2.textContent = 'Exp 1';

    const block3 = document.createElement('div');
    block3.dataset.pdfBlock = 'experience-2';
    block3.dataset.pdfContinuationTitle = 'Expériences Professionnelles (suite)';
    block3.textContent = 'Exp 2';

    template.appendChild(block1);
    template.appendChild(block2);
    template.appendChild(block3);
    document.body.appendChild(template);

    // Mock heights so block1 (600px) + block2 (450px) > 1029px -> splits onto multiple pages
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      if (this.dataset?.pdfBlock === 'header') {
        return { height: 600, width: 718, top: 0, left: 0, bottom: 600, right: 718 };
      }
      if (this.dataset?.pdfBlock === 'experience-1') {
        return { height: 500, width: 718, top: 0, left: 0, bottom: 500, right: 718 };
      }
      if (this.dataset?.pdfBlock === 'experience-2') {
        return { height: 600, width: 718, top: 0, left: 0, bottom: 600, right: 718 };
      }
      return { height: 0, width: 0, top: 0, left: 0, bottom: 0, right: 0 };
    });

    const capturedTexts = [];
    html2canvasMock.mockImplementation((el) => {
      capturedTexts.push(el.textContent);
      return Promise.resolve({
        width: 794,
        height: 1123,
        toDataURL: () => 'data:image/jpeg;base64,pagedata',
      });
    });

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledWith('CV_Martin_Delory_Java_Backend.pdf');
    }, { timeout: 3000 });

    // Page 1: header (600px); Page 2: exp-1 (500px); Page 3: exp-2 (600px, with continuation title)
    expect(capturedTexts).toHaveLength(3);
    expect(capturedTexts[0]).toContain('Page 1 / 3');
    expect(capturedTexts[1]).toContain('Page 2 / 3');
    expect(capturedTexts[2]).toContain('Expériences Professionnelles (suite)');
    expect(capturedTexts[2]).toContain('Page 3 / 3');
    expect(mockAddPage).toHaveBeenCalledTimes(2);
    expect(mockAddImage).toHaveBeenCalledTimes(3);
  });

  it('handles image loading via onload/onerror when image is not yet complete', async () => {
    // Temporarily override complete to return false for this test
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      get() { return false; },
      configurable: true,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      get() { return 0; },
      configurable: true,
    });

    const template = document.createElement('div');
    template.id = 'cv-pdf-template';
    const img = document.createElement('img');
    template.appendChild(img);
    document.body.appendChild(template);

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    // Manually trigger onload on the cloned image to resolve the promise
    await new Promise(resolve => setTimeout(resolve, 50));
    const clonedImages = document.querySelectorAll('img');
    clonedImages.forEach(imgEl => {
      if (imgEl.onload) imgEl.onload();
    });

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledWith('CV_Martin_Delory_Java_Backend.pdf');
    }, { timeout: 3000 });

    // Restore the global mock
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      get() { return true; },
      configurable: true,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      get() { return 100; },
      configurable: true,
    });
  });
});
