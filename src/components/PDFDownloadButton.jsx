import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const PDF_PAGE_WIDTH_PX = 794;    // 210 mm à 96 DPI
const PDF_PAGE_HEIGHT_PX = 1123;  // 297 mm à 96 DPI
const PDF_PAGE_PADDING_X = 34;
const PDF_PAGE_PADDING_TOP = 28;
const PDF_PAGE_PADDING_BOTTOM = 26;
const PDF_FOOTER_HEIGHT_PX = 24;
const PDF_CONTENT_MAX_HEIGHT_PX =
    PDF_PAGE_HEIGHT_PX - PDF_PAGE_PADDING_TOP - PDF_PAGE_PADDING_BOTTOM - PDF_FOOTER_HEIGHT_PX;
const CONTINUATION_HEADER_HEIGHT_PX = 30;

const measureBlockHeight = (el) => {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    const marginTop = parseFloat(style.marginTop) || 0;
    const marginBottom = parseFloat(style.marginBottom) || 0;
    return Math.ceil(rect.height + marginTop + marginBottom);
};

const createContinuationHeading = (title) => {
    const heading = document.createElement('div');
    heading.textContent = title;
    heading.style.fontSize = '10pt';
    heading.style.fontWeight = '700';
    heading.style.color = '#0f172a';
    heading.style.borderBottom = '1.5px solid #cbd5e1';
    heading.style.paddingBottom = '3px';
    heading.style.marginBottom = '8px';
    heading.style.textTransform = 'uppercase';
    heading.style.letterSpacing = '0.5px';
    return heading;
};

const createPageFooter = (label, pageNumber, totalPages) => {
    const footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.justifyContent = 'space-between';
    footer.style.alignItems = 'center';
    footer.style.borderTop = '1px solid #e2e8f0';
    footer.style.paddingTop = '5px';
    footer.style.marginTop = '6px';
    footer.style.fontSize = '8pt';
    footer.style.color = '#64748b';

    const left = document.createElement('span');
    left.textContent = label;

    const right = document.createElement('span');
    right.textContent = `Page ${pageNumber} / ${totalPages}`;

    footer.appendChild(left);
    footer.appendChild(right);
    return footer;
};

/**
 * Ajoute un canvas dans le document PDF à pleine largeur A4 lisible,
 * en découpant sur plusieurs pages si nécessaire (jamais de réduction illisible).
 */
const addCanvasToPdf = (pdf, canvas, addNewPageFirst) => {
    const pdfWidth = pdf.internal.pageSize.getWidth();   // 210 mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297 mm
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    // Cas standard : le canvas tient dans une page A4 (tolérance d'arrondi 0.5 mm)
    if (imgHeight <= pdfHeight + 0.5) {
        if (addNewPageFirst) {
            pdf.addPage();
        }
        const imgData = canvas.toDataURL('image/jpeg', 0.96);
        pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, Math.min(imgHeight, pdfHeight));
        return;
    }

    // Fallback multi-pages : découpage net à pleine largeur A4 (aucune compression de police)
    const pageHeightPx = Math.floor((canvas.width * pdfHeight) / pdfWidth);
    const sliceCanvas = document.createElement('canvas');
    const sliceCtx = typeof sliceCanvas.getContext === 'function' ? sliceCanvas.getContext('2d') : null;

    if (sliceCtx && typeof canvas.getContext === 'function') {
        let offsetY = 0;
        let sliceIndex = 0;
        while (offsetY < canvas.height) {
            const sliceHeight = Math.min(pageHeightPx, canvas.height - offsetY);
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = sliceHeight;
            sliceCtx.fillStyle = '#ffffff';
            sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            sliceCtx.drawImage(canvas, 0, offsetY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

            if (addNewPageFirst || sliceIndex > 0) {
                pdf.addPage();
            }
            const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.96);
            const sliceHeightMm = (sliceHeight * pdfWidth) / canvas.width;
            pdf.addImage(sliceData, 'JPEG', 0, 0, imgWidth, sliceHeightMm);

            offsetY += sliceHeight;
            sliceIndex += 1;
        }
        return;
    }

    // Fallback sans contexte 2D (ex: jsdom en tests unitaires)
    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    let remainingHeight = imgHeight;
    let positionY = 0;
    let sliceIndex = 0;

    while (remainingHeight > 0.5) {
        if (addNewPageFirst || sliceIndex > 0) {
            pdf.addPage();
        }
        pdf.addImage(imgData, 'JPEG', 0, positionY, imgWidth, imgHeight);
        remainingHeight -= pdfHeight;
        positionY -= pdfHeight;
        sliceIndex += 1;
    }
};

const PDFDownloadButton = ({ className = '', style = {}, variant = 'primary' }) => {
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        if (loading) return;
        setLoading(true);

        let container = null;
        try {
            const source = document.getElementById('cv-pdf-template');
            if (!source) {
                throw new Error("L'élément modèle PDF (#cv-pdf-template) est introuvable.");
            }

            // 1. Créer un conteneur temporaire pour la mesure et la capture
            container = document.createElement('div');
            container.style.position = 'absolute';
            container.style.top = '0px';
            container.style.left = '0px';
            container.style.width = `${PDF_PAGE_WIDTH_PX}px`;
            container.style.zIndex = '-99999';
            container.style.opacity = '1';
            container.style.pointerEvents = 'none';
            container.style.backgroundColor = '#ffffff';

            // 2. Cloner le template dans le conteneur
            const clone = source.cloneNode(true);
            clone.removeAttribute('id');
            clone.style.position = 'static';
            clone.style.left = '0px';
            clone.style.top = '0px';
            clone.style.width = `${PDF_PAGE_WIDTH_PX}px`;
            clone.style.visibility = 'visible';
            clone.style.opacity = '1';
            clone.style.display = 'block';

            container.appendChild(clone);
            document.body.appendChild(container);

            // 3. Attendre que les images (photo de profil) du clone soient bien chargées
            const images = Array.from(clone.getElementsByTagName('img'));
            await Promise.all(
                images.map((img) => {
                    if (img.complete && img.naturalWidth !== 0) return Promise.resolve();
                    return new Promise((resolve) => {
                        img.onload = resolve;
                        img.onerror = resolve;
                    });
                })
            );

            // Petite pause pour garantir que le moteur de rendu du navigateur a peint l'élément
            await new Promise((r) => setTimeout(r, 150));

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });

            const canvasOptions = {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                windowWidth: PDF_PAGE_WIDTH_PX,
            };

            const blocks = Array.from(clone.querySelectorAll('[data-pdf-block]'));

            if (blocks.length > 0) {
                // 4a. Pagination intelligente par blocs (évite de couper le texte entre 2 pages)
                const pages = [];
                let currentPage = [];
                let currentHeight = 0;

                for (const block of blocks) {
                    const blockHeight = measureBlockHeight(block);
                    if (currentPage.length > 0 && currentHeight + blockHeight > PDF_CONTENT_MAX_HEIGHT_PX) {
                        pages.push(currentPage);
                        currentPage = [];
                        currentHeight = 0;
                        if (block.dataset.pdfContinuationTitle) {
                            currentHeight += CONTINUATION_HEADER_HEIGHT_PX;
                        }
                    }
                    currentPage.push(block);
                    currentHeight += blockHeight;
                }
                if (currentPage.length > 0) {
                    pages.push(currentPage);
                }

                const baseFontFamily = clone.style.fontFamily || 'Arial, Helvetica, sans-serif';
                const baseFontSize = clone.style.fontSize || '8.75pt';
                const baseLineHeight = clone.style.lineHeight || '1.4';
                const baseColor = clone.style.color || '#1e293b';
                const footerLabel = clone.dataset.pdfFooterLabel || 'CV';

                container.innerHTML = '';

                for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
                    const pageBlocks = pages[pageIndex];
                    const pageEl = document.createElement('div');
                    pageEl.style.width = `${PDF_PAGE_WIDTH_PX}px`;
                    pageEl.style.minHeight = `${PDF_PAGE_HEIGHT_PX}px`;
                    pageEl.style.backgroundColor = '#ffffff';
                    pageEl.style.color = baseColor;
                    pageEl.style.fontFamily = baseFontFamily;
                    pageEl.style.fontSize = baseFontSize;
                    pageEl.style.lineHeight = baseLineHeight;
                    pageEl.style.padding = `${PDF_PAGE_PADDING_TOP}px ${PDF_PAGE_PADDING_X}px ${PDF_PAGE_PADDING_BOTTOM}px`;
                    pageEl.style.boxSizing = 'border-box';
                    pageEl.style.display = 'flex';
                    pageEl.style.flexDirection = 'column';
                    pageEl.style.justifyContent = 'space-between';

                    const contentEl = document.createElement('div');
                    if (pageIndex > 0 && pageBlocks[0]?.dataset?.pdfContinuationTitle) {
                        contentEl.appendChild(createContinuationHeading(pageBlocks[0].dataset.pdfContinuationTitle));
                    }
                    for (const block of pageBlocks) {
                        contentEl.appendChild(block);
                    }
                    pageEl.appendChild(contentEl);

                    if (pages.length > 1) {
                        pageEl.appendChild(createPageFooter(footerLabel, pageIndex + 1, pages.length));
                    }

                    container.appendChild(pageEl);
                    const pageCanvas = await html2canvas(pageEl, canvasOptions);
                    addCanvasToPdf(pdf, pageCanvas, pageIndex > 0);
                    container.removeChild(pageEl);
                }
            } else {
                // 4b. Capture directe et découpage multi-pages à taille lisible
                const canvas = await html2canvas(clone, canvasOptions);
                addCanvasToPdf(pdf, canvas, false);
            }

            // 5. Nettoyer le conteneur du DOM immédiatement
            if (container && container.parentNode) {
                container.parentNode.removeChild(container);
                container = null;
            }

            // 6. Téléchargement du fichier PDF
            pdf.save('CV_Martin_Delory_Java_Backend.pdf');

        } catch (error) {
            console.error('Erreur lors de la génération du PDF :', error);
            alert('Une erreur est survenue lors du téléchargement du PDF. Détails dans la console.');
        } finally {
            if (container && container.parentNode) {
                container.parentNode.removeChild(container);
            }
            setLoading(false);
        }
    };

    const isNav = variant === 'nav';

    return (
        <button
            onClick={handleDownload}
            disabled={loading}
            className={`btn-pdf ${className}`}
            title="Télécharger le CV au format PDF"
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: isNav ? '0.45rem 1rem' : '0.85rem 1.8rem',
                fontSize: isNav ? '0.85rem' : '1.05rem',
                fontWeight: '600',
                borderRadius: '6px',
                border: '1px solid var(--color-primary)',
                backgroundColor: isNav ? 'rgba(59, 130, 246, 0.15)' : 'var(--color-primary)',
                color: '#ffffff',
                cursor: loading ? 'wait' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: isNav ? 'none' : '0 4px 14px rgba(59, 130, 246, 0.4)',
                opacity: loading ? 0.8 : 1,
                marginLeft: isNav ? '20px' : '0',
                ...style,
            }}
            onMouseEnter={(e) => {
                if (!loading) {
                    e.currentTarget.style.backgroundColor = isNav ? 'var(--color-primary)' : 'var(--color-primary-dark)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                }
            }}
            onMouseLeave={(e) => {
                if (!loading) {
                    e.currentTarget.style.backgroundColor = isNav ? 'rgba(59, 130, 246, 0.15)' : 'var(--color-primary)';
                    e.currentTarget.style.transform = 'translateY(0)';
                }
            }}
        >
            {loading ? (
                <>
                    <Loader2 size={isNav ? 16 : 20} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Génération PDF…</span>
                </>
            ) : (
                <>
                    <Download size={isNav ? 16 : 20} />
                    <span>Télécharger CV (PDF)</span>
                </>
            )}
        </button>
    );
};

export default PDFDownloadButton;
