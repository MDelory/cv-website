import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { generateAndDownloadCVPdf } from '../utils/pdfGenerator';

const PDFDownloadButton = ({ className = '', style = {}, variant = 'primary' }) => {
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        if (loading) return;
        setLoading(true);

        try {
            await generateAndDownloadCVPdf('CV_Martin_Delory_FullStack_Senior.pdf');
        } catch (error) {
            console.error('Erreur lors de la génération du PDF :', error);
            alert('Une erreur est survenue lors du téléchargement du PDF. Détails dans la console.');
        } finally {
            setLoading(false);
        }
    };

    const isNav = variant === 'nav';

    return (
        <button
            onClick={handleDownload}
            disabled={loading}
            className={`btn-pdf ${isNav ? 'btn-pdf-nav' : 'btn-pdf-primary'} ${className}`.trim()}
            title="Télécharger le CV au format PDF (vectoriel compatible ATS)"
            style={style}
        >
            {loading ? (
                <>
                    <Loader2 size={isNav ? 15 : 18} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Génération PDF…</span>
                </>
            ) : (
                <>
                    <Download size={isNav ? 15 : 18} />
                    <span>Télécharger CV (PDF)</span>
                </>
            )}
        </button>
    );
};

export default PDFDownloadButton;
