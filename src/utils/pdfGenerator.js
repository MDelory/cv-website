import { jsPDF } from 'jspdf';
import {
    personalInfo,
    getAge,
    profileSummary,
    skillCategories,
    experiences,
    education,
    hobbies,
    sideProjects,
} from '../data/cvData';
import { calculateDuration, sortByStartDateDesc } from './dateUtils';
import profileImgUrl from '../assets/portrait.jpg';

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_X = 15;
const MARGIN_TOP = 14;
const MARGIN_BOTTOM = 16;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const MAX_Y = PAGE_HEIGHT - MARGIN_BOTTOM;

const COLORS = {
    ink: [15, 23, 42],        // #0f172a
    body: [51, 65, 85],       // #334155
    muted: [100, 116, 139],   // #64748b
    primary: [29, 78, 216],   // #1d4ed8
    border: [203, 213, 225],  // #cbd5e1
    divider: [226, 232, 240], // #e2e8f0
    surface: [248, 250, 252], // #f8fafc
};

/**
 * Normalise les caractères Unicode hors WinAnsiEncoding (ex: flèche →, apostrophe typographique)
 * pour garantir un rendu vectoriel propre et un texte 100 % extractible par les ATS.
 */
export const sanitizePdfText = (value = '') =>
    String(value)
        .replace(/→/g, 'à')
        .replace(/[’‘]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/…/g, '...')
        .replace(/—/g, '-')
        .replace(/–/g, '-')
        .replace(/·/g, '·')
        .replace(/œ/g, 'oe')
        .replace(/Œ/g, 'OE');

const formatMonthYear = (dateStr) => {
    if (!dateStr) return "Aujourd'hui";
    return sanitizePdfText(
        new Date(dateStr).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
    );
};

/**
 * Charge l'image de profil en data URL JPEG compatible jsPDF (silencieux en cas d'échec ou hors navigateur).
 */
export const loadImageAsDataUrl = async (src) => {
    if (!src || typeof window === 'undefined' || typeof Image === 'undefined') {
        return null;
    }
    if (typeof src === 'string' && src.startsWith('data:image/')) {
        return src;
    }

    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const targetW = 240;
                const targetH = Math.round((img.naturalHeight / img.naturalWidth) * targetW) || 336;
                canvas.width = targetW;
                canvas.height = targetH;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(null);
                    return;
                }
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, targetW, targetH);
                ctx.drawImage(img, 0, 0, targetW, targetH);
                resolve(canvas.toDataURL('image/jpeg', 0.88));
            } catch {
                resolve(null);
            }
        };
        img.onerror = () => resolve(null);
        img.src = src;
    });
};

/**
 * Construit un CV PDF vectoriel natif (texte sélectionnable, liens cliquables,
 * lecture linéaire optimisée ATS et mise en page aérée sur 2 pages A4).
 */
export const buildCVPdfDocument = (options = {}) => {
    const {
        data = {
            personalInfo,
            age: getAge(),
            profileSummary,
            skillCategories,
            experiences,
            education,
            hobbies,
            sideProjects,
        },
        portraitDataUrl = null,
    } = options;

    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
    });

    const fullName = sanitizePdfText(`${data.personalInfo.firstName} ${data.personalInfo.lastName}`);
    const roleTitle = sanitizePdfText(data.personalInfo.title);

    if (typeof pdf.setProperties === 'function') {
        pdf.setProperties({
            title: `${fullName} - CV ${roleTitle}`,
            subject: 'CV Développeur Senior Full-Stack - Conception, Architecture & Delivery',
            author: fullName,
            keywords: 'Développeur Senior Full-Stack, Java, Spring Boot, Vue.js, React, Architecture, Microservices, DDD, GCP, PostgreSQL, Docker, IA',
            creator: fullName,
        });
    }

    let y = MARGIN_TOP;

    const setColor = (rgb) => pdf.setTextColor(rgb[0], rgb[1], rgb[2]);

    const ensureSpace = (neededMm, continuationTitle = null) => {
        if (y + neededMm <= MAX_Y) return false;
        pdf.addPage();
        y = MARGIN_TOP;
        if (continuationTitle) {
            drawSectionHeader(continuationTitle);
        }
        return true;
    };

    const drawSectionHeader = (title) => {
        ensureSpace(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9.5);
        setColor(COLORS.ink);
        pdf.text(sanitizePdfText(title).toUpperCase(), MARGIN_X, y);

        const lineY = y + 1.8;
        pdf.setDrawColor(...COLORS.divider);
        pdf.setLineWidth(0.3);
        pdf.line(MARGIN_X, lineY, PAGE_WIDTH - MARGIN_X, lineY);

        pdf.setDrawColor(...COLORS.primary);
        pdf.setLineWidth(0.75);
        pdf.line(MARGIN_X, lineY, MARGIN_X + 16, lineY);

        y = lineY + 5.2;
    };

    // ─── 1. EN-TÊTE EXÉCUTIF ───
    const photoW = portraitDataUrl ? 19 : 0;
    const photoH = portraitDataUrl ? 26.5 : 0;
    const headerTextWidth = portraitDataUrl ? CONTENT_WIDTH - photoW - 6 : CONTENT_WIDTH;

    if (portraitDataUrl) {
        const photoX = PAGE_WIDTH - MARGIN_X - photoW;
        const photoY = MARGIN_TOP - 1.5;
        pdf.addImage(portraitDataUrl, 'JPEG', photoX, photoY, photoW, photoH);
        pdf.setDrawColor(...COLORS.border);
        pdf.setLineWidth(0.35);
        pdf.rect(photoX, photoY, photoW, photoH);
    }

    // Nom & Prénom
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(20);
    setColor(COLORS.ink);
    pdf.text(
        sanitizePdfText(`${data.personalInfo.firstName} ${data.personalInfo.lastName.toUpperCase()}`),
        MARGIN_X,
        y + 4.5
    );
    y += 10.2;

    // Titre de poste
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    setColor(COLORS.primary);
    const titleLines = pdf.splitTextToSize(roleTitle, headerTextWidth);
    pdf.text(titleLines, MARGIN_X, y);
    y += titleLines.length * 4.8 + 1.5;

    // Coordonnées linéaires ATS (sans emojis) avec liens cliquables
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.8);
    setColor(COLORS.body);

    const contactLine1 = sanitizePdfText(
        `${data.personalInfo.email}  |  ${data.personalInfo.location}  |  ${data.personalInfo.mobility}`
    );
    pdf.text(contactLine1, MARGIN_X, y);
    if (typeof pdf.link === 'function' && data.personalInfo.email) {
        const emailW = pdf.getTextWidth(sanitizePdfText(data.personalInfo.email));
        pdf.link(MARGIN_X, y - 3.2, emailW, 4.2, { url: `mailto:${data.personalInfo.email}` });
    }
    y += 4.5;

    const linkedinLabel = sanitizePdfText(data.personalInfo.linkedin);
    const githubLabel = sanitizePdfText(data.personalInfo.github);
    const separator = '  |  ';

    setColor(COLORS.primary);
    pdf.text(linkedinLabel, MARGIN_X, y);
    const linkedinW = pdf.getTextWidth(linkedinLabel);
    if (typeof pdf.link === 'function') {
        pdf.link(MARGIN_X, y - 3.2, linkedinW, 4.2, { url: `https://${data.personalInfo.linkedin}` });
    }

    setColor(COLORS.muted);
    pdf.text(separator, MARGIN_X + linkedinW, y);
    const sepW = pdf.getTextWidth(separator);

    setColor(COLORS.primary);
    const githubX = MARGIN_X + linkedinW + sepW;
    pdf.text(githubLabel, githubX, y);
    if (typeof pdf.link === 'function') {
        const githubW = pdf.getTextWidth(githubLabel);
        pdf.link(githubX, y - 3.2, githubW, 4.2, { url: `https://${data.personalInfo.github}` });
    }

    y = Math.max(y + 4.5, MARGIN_TOP + photoH + 2);

    // Ligne de séparation d'en-tête
    pdf.setDrawColor(...COLORS.primary);
    pdf.setLineWidth(0.5);
    pdf.line(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y);
    y += 6.5;

    // ─── 2. PROFIL PROFESSIONNEL (SYNTHÈSE SCANNABLE) ───
    const summaryText = sanitizePdfText(
        data.profileSummary.short
            ? data.profileSummary.short(data.age)
            : data.profileSummary.full(data.age)
    );
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.2);
    const summaryLines = pdf.splitTextToSize(summaryText, CONTENT_WIDTH - 8);
    const summaryBoxH = summaryLines.length * 4.4 + 6;

    pdf.setFillColor(...COLORS.surface);
    pdf.rect(MARGIN_X, y - 2, CONTENT_WIDTH, summaryBoxH, 'F');
    pdf.setFillColor(...COLORS.primary);
    pdf.rect(MARGIN_X, y - 2, 1.2, summaryBoxH, 'F');

    setColor(COLORS.body);
    pdf.text(summaryLines, MARGIN_X + 4.5, y + 2.5, { lineHeightFactor: 1.38 });
    y += summaryBoxH + 5.5;

    // ─── 3. COMPÉTENCES TECHNIQUES (FORMAT LINÉAIRE ATS) ───
    drawSectionHeader('Compétences Techniques');

    data.skillCategories.forEach((cat) => {
        const label = sanitizePdfText(`${cat.title} : `);
        const sourceItems = Array.isArray(cat.pdfKeywords) && cat.pdfKeywords.length > 0
            ? cat.pdfKeywords
            : cat.skills;
        const keywords = sanitizePdfText(sourceItems.join(' · '));

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.8);
        const labelW = pdf.getTextWidth(label);

        pdf.setFont('helvetica', 'normal');
        const firstLineBudget = Math.max(CONTENT_WIDTH - labelW, 40);
        const words = keywords.split(' ');
        const lines = [];
        let current = '';

        for (const word of words) {
            const candidate = current ? `${current} ${word}` : word;
            const maxW = lines.length === 0 ? firstLineBudget : CONTENT_WIDTH;
            if (pdf.getTextWidth(candidate) <= maxW) {
                current = candidate;
            } else {
                if (current) lines.push(current.replace(/\s*·$/, ''));
                current = word === '·' ? '' : word;
            }
        }
        if (current) lines.push(current.replace(/\s*·$/, ''));

        ensureSpace(lines.length * 4.1 + 2.5, 'Compétences Techniques (suite)');

        pdf.setFont('helvetica', 'bold');
        setColor(COLORS.ink);
        pdf.text(label, MARGIN_X, y);

        pdf.setFont('helvetica', 'normal');
        setColor(COLORS.body);
        if (lines.length > 0) {
            pdf.text(lines[0], MARGIN_X + labelW, y);
            for (let i = 1; i < lines.length; i += 1) {
                y += 4.1;
                pdf.text(lines[i], MARGIN_X, y);
            }
        }
        y += 5.4;
    });

    y += 2.5;

    // ─── 4. EXPÉRIENCES PROFESSIONNELLES ───
    const sortedExperiences = sortByStartDateDesc(data.experiences);
    const stageExperiences = sortedExperiences.filter((e) =>
        e.title?.toLowerCase().includes('stagiaire')
    );
    const mainExperiences = sortedExperiences.filter(
        (e) => !e.title?.toLowerCase().includes('stagiaire')
    );

    drawSectionHeader('Expériences Professionnelles');

    mainExperiences.forEach((exp, expIdx) => {
        const duration = sanitizePdfText(calculateDuration(exp.startDate, exp.endDate || new Date()));
        const periodStr = `${formatMonthYear(exp.startDate)} - ${formatMonthYear(exp.endDate)} (${duration})`;
        const companyLine = sanitizePdfText(
            exp.client ? `${exp.client} - ${exp.company}` : exp.company || ''
        );

        pdf.setFont('helvetica', 'italic');
        pdf.setFontSize(8.7);
        const descLines = exp.description
            ? pdf.splitTextToSize(sanitizePdfText(exp.description), CONTENT_WIDTH)
            : [];
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8.9);
        const firstBulletLines = exp.bullets?.[0]
            ? pdf.splitTextToSize(sanitizePdfText(exp.bullets[0]), CONTENT_WIDTH - 4.5)
            : [];

        // Évite les titres orphelins en bas de page : garde titre + société + contexte + 1re puce ensemble
        const minBlockHeight = 11 + descLines.length * 4.0 + firstBulletLines.length * 4.0 + 4;
        ensureSpace(minBlockHeight, 'Expériences Professionnelles (suite)');

        // Ligne 1 : Titre à gauche, Période à droite
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10.2);
        setColor(COLORS.ink);
        pdf.text(sanitizePdfText(exp.title), MARGIN_X, y);

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.4);
        setColor(COLORS.primary);
        const periodW = pdf.getTextWidth(periodStr);
        pdf.text(periodStr, PAGE_WIDTH - MARGIN_X - periodW, y);
        y += 4.6;

        // Ligne 2 : Client / Entreprise
        if (companyLine) {
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(8.8);
            setColor(COLORS.muted);
            pdf.text(companyLine, MARGIN_X, y);
            y += 4.4;
        }

        // Contexte
        if (descLines.length > 0) {
            pdf.setFont('helvetica', 'italic');
            pdf.setFontSize(8.7);
            setColor(COLORS.body);
            pdf.text(descLines, MARGIN_X, y, { lineHeightFactor: 1.35 });
            y += descLines.length * 4.0 + 1.2;
        }

        // Réalisations (puces)
        if (exp.bullets && exp.bullets.length > 0) {
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.9);
            setColor(COLORS.body);

            exp.bullets.forEach((bullet) => {
                const bLines = pdf.splitTextToSize(sanitizePdfText(bullet), CONTENT_WIDTH - 4.5);
                ensureSpace(bLines.length * 4.0 + 1.5, 'Expériences Professionnelles (suite)');

                setColor(COLORS.primary);
                pdf.text('•', MARGIN_X + 0.8, y);
                setColor(COLORS.body);
                pdf.text(bLines, MARGIN_X + 4.2, y, { lineHeightFactor: 1.35 });
                y += bLines.length * 4.0 + 0.8;
            });
        }

        // Environnement technique
        if (exp.envTechnique) {
            const envPrefix = 'Stack : ';
            const envText = sanitizePdfText(exp.envTechnique);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.1);
            const envLines = pdf.splitTextToSize(`${envPrefix}${envText}`, CONTENT_WIDTH);
            ensureSpace(envLines.length * 3.7 + 2, 'Expériences Professionnelles (suite)');

            pdf.setFont('helvetica', 'bold');
            setColor(COLORS.muted);
            pdf.text(envPrefix, MARGIN_X, y + 0.5);
            const prefixW = pdf.getTextWidth(envPrefix);

            pdf.setFont('helvetica', 'normal');
            setColor(COLORS.primary);
            const firstRemainder = envLines[0].slice(envPrefix.length).replace(/^\s*·\s*/, '');
            pdf.text(firstRemainder, MARGIN_X + prefixW, y + 0.5);
            for (let i = 1; i < envLines.length; i += 1) {
                y += 3.7;
                pdf.text(envLines[i].replace(/^\s*·\s*/, ''), MARGIN_X, y + 0.5);
            }
            y += 4.4;
        }

        // Séparateur léger entre expériences
        if (expIdx < mainExperiences.length - 1) {
            y += 1.2;
            pdf.setDrawColor(...COLORS.divider);
            pdf.setLineWidth(0.2);
            pdf.line(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y);
            y += 4.8;
        } else {
            y += 3.5;
        }
    });

    // Stages antérieurs en format compact (évite de diluer la séniorité tout en restant complet)
    if (stageExperiences.length > 0) {
        ensureSpace(stageExperiences.length * 5.5 + 8, 'Expériences Professionnelles (suite)');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.5);
        setColor(COLORS.muted);
        pdf.text('Premières expériences (Stages)', MARGIN_X, y);
        y += 4.2;

        stageExperiences.forEach((exp) => {
            const duration = sanitizePdfText(calculateDuration(exp.startDate, exp.endDate));
            const line = sanitizePdfText(
                `${exp.company} (${formatMonthYear(exp.startDate)} - ${duration}) : ${exp.description}`
            );
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.4);
            const lines = pdf.splitTextToSize(line, CONTENT_WIDTH - 4);
            ensureSpace(lines.length * 3.8 + 1.5);
            setColor(COLORS.primary);
            pdf.text('•', MARGIN_X + 0.8, y);
            setColor(COLORS.body);
            pdf.text(lines, MARGIN_X + 4.2, y, { lineHeightFactor: 1.32 });
            y += lines.length * 3.8 + 1.2;
        });

        y += 3;
    }

    // ─── 5. FORMATION ───
    if (data.education && data.education.length > 0) {
        ensureSpace(data.education.length * 6.5 + 12);
        drawSectionHeader('Formation');

        data.education.forEach((edu) => {
            const titleText = sanitizePdfText(edu.shortTitle || edu.title);
            const metaText = sanitizePdfText(
                [edu.establishment, edu.description].filter(Boolean).join(' - ')
            );
            const yearText = sanitizePdfText(edu.year);

            ensureSpace(9.5);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(9.2);
            setColor(COLORS.ink);
            pdf.text(titleText, MARGIN_X, y);

            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(8.4);
            setColor(COLORS.primary);
            const yearW = pdf.getTextWidth(yearText);
            pdf.text(yearText, PAGE_WIDTH - MARGIN_X - yearW, y);
            y += 4.1;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.5);
            setColor(COLORS.muted);
            pdf.text(metaText, MARGIN_X, y);
            y += 5.2;
        });

        y += 2;
    }

    // ─── 6. PROJETS PERSONNELS ───
    if (data.sideProjects && data.sideProjects.length > 0) {
        ensureSpace(22);
        drawSectionHeader('Projets Personnels');

        data.sideProjects.forEach((project) => {
            const header = sanitizePdfText(
                project.status ? `${project.title} (${project.status})` : project.title
            );
            const stack = sanitizePdfText(project.stack);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.6);
            const descLines = pdf.splitTextToSize(sanitizePdfText(project.description), CONTENT_WIDTH);

            ensureSpace(descLines.length * 3.9 + 9.5);

            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(9.2);
            setColor(COLORS.ink);
            pdf.text(header, MARGIN_X, y);

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.2);
            setColor(COLORS.primary);
            const stackW = pdf.getTextWidth(stack);
            pdf.text(stack, PAGE_WIDTH - MARGIN_X - stackW, y);
            y += 4.1;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.6);
            setColor(COLORS.body);
            pdf.text(descLines, MARGIN_X, y, { lineHeightFactor: 1.35 });
            y += descLines.length * 3.9 + 2.4;
        });

        y += 1.5;
    }

    // ─── 7. CENTRES D'INTÉRÊT ───
    if (data.hobbies && data.hobbies.length > 0) {
        ensureSpace(14);
        drawSectionHeader("Centres d'Intérêt");
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        setColor(COLORS.body);
        const hobbyText = sanitizePdfText(data.hobbies.map((h) => h.name).join('   ·   '));
        pdf.text(hobbyText, MARGIN_X, y);
    }

    // ─── PIEDS DE PAGE SUR TOUTES LES PAGES ───
    const totalPages = typeof pdf.getNumberOfPages === 'function' ? pdf.getNumberOfPages() : 1;
    for (let page = 1; page <= totalPages; page += 1) {
        if (typeof pdf.setPage === 'function') {
            pdf.setPage(page);
        }
        const footerY = PAGE_HEIGHT - 8.5;
        pdf.setDrawColor(...COLORS.divider);
        pdf.setLineWidth(0.25);
        pdf.line(MARGIN_X, footerY - 3.5, PAGE_WIDTH - MARGIN_X, footerY - 3.5);

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        setColor(COLORS.muted);
        pdf.text(
            sanitizePdfText(`${fullName} - Développeur Senior Full-Stack`),
            MARGIN_X,
            footerY
        );

        const pageLabel = `Page ${page} / ${totalPages}`;
        const pageLabelW = pdf.getTextWidth(pageLabel);
        pdf.text(pageLabel, PAGE_WIDTH - MARGIN_X - pageLabelW, footerY);
    }

    return pdf;
};

/**
 * Génère et télécharge le CV PDF vectoriel (ATS-friendly).
 */
export const generateAndDownloadCVPdf = async (
    filename = 'CV_Martin_Delory_FullStack_Senior.pdf',
    saveFn = (doc, name) => doc.save(name)
) => {
    const portraitDataUrl = await loadImageAsDataUrl(profileImgUrl);
    const pdf = buildCVPdfDocument({ portraitDataUrl });
    saveFn(pdf, filename);
    return pdf;
};
