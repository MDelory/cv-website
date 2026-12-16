import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import PDFDownloadButton from '../PDFDownloadButton';

const mockGenerateAndDownload = vi.fn();

vi.mock('../../utils/pdfGenerator', () => ({
  generateAndDownloadCVPdf: (...args) => mockGenerateAndDownload(...args),
}));

describe('PDFDownloadButton component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGenerateAndDownload.mockResolvedValue({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders primary variant by default', () => {
    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('btn-pdf-primary');
  });

  it('renders nav variant when variant="nav"', () => {
    render(<PDFDownloadButton variant="nav" />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('btn-pdf-nav');
  });

  it('triggers vector PDF download with Full-Stack filename on click', async () => {
    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(mockGenerateAndDownload).toHaveBeenCalledWith('CV_Martin_Delory_FullStack_Senior.pdf');
    });
  });

  it('ignores duplicate clicks while PDF generation is in progress', async () => {
    let resolvePdf;
    mockGenerateAndDownload.mockImplementationOnce(
      () => new Promise((resolve) => { resolvePdf = resolve; })
    );

    render(<PDFDownloadButton />);
    const button = screen.getByRole('button', { name: /télécharger cv/i });

    fireEvent.click(button);
    expect(screen.getByText(/Génération PDF/i)).toBeInTheDocument();
    fireEvent.click(button);

    resolvePdf({});

    await waitFor(() => {
      expect(screen.getByText(/Télécharger CV/i)).toBeInTheDocument();
    });
    expect(mockGenerateAndDownload).toHaveBeenCalledTimes(1);
  });

  it('shows error alert when PDF generation fails', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGenerateAndDownload.mockRejectedValueOnce(new Error('PDF failed'));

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
});
