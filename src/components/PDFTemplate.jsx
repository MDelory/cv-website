import React from 'react';
import { personalInfo, getAge, profileSummary, skillCategories, experiences, education, hobbies, sideProjects } from '../data/cvData';
import { calculateDuration, sortByStartDateDesc } from '../utils/dateUtils';
import profileImg from '../assets/person_cutout.png';


/**
 * PDFTemplate - Template du CV exportable en PDF (A4, multi-pages lisible).
 * Consomme à 100% les données dynamiques de cvData.js et dateUtils.
 * Chaque bloc majeur porte l'attribut `data-pdf-block` pour permettre une
 * pagination intelligente sans couper de ligne ou de section entre deux pages.
 */
const PDFTemplate = () => {
    const age = getAge();

    // Couleurs concrètes pour un rendu 100% fiable dans html2canvas
    const C = {
        primary: '#2563eb',
        dark:    '#0f172a',
        text:    '#1e293b',
        muted:   '#475569',
        body:    '#334155',
        bg:      '#f1f5f9',
        bgSoft:  '#f8fafc',
        border:  '#cbd5e1',
        white:   '#ffffff',
    };

    const H = {
        section: {
            fontSize: '10pt',
            fontWeight: '700',
            color: C.dark,
            borderBottom: `1.5px solid ${C.border}`,
            paddingBottom: '3px',
            marginBottom: '8px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
        },
    };

    // Trier les expériences par date de début décroissante (du plus récent au moins récent)
    const sortedExperiences = sortByStartDateDesc(experiences);

    // Séparer les expériences principales et les stages pour un affichage A4 élégant
    const stageExperiences = sortedExperiences.filter(e => e.title?.toLowerCase().includes('stagiaire'));
    const mainExperiences = sortedExperiences.filter(e => !e.title?.toLowerCase().includes('stagiaire'));

    const renderExperienceCard = (exp, isLastMain) => {
        const duration = calculateDuration(exp.startDate, exp.endDate || new Date());
        const startStr = new Date(exp.startDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
        const endStr = exp.endDate ? new Date(exp.endDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : "Aujourd'hui";
        const metaStr = exp.client ? `${exp.company} — Mission Client : ${exp.client}` : exp.company;

        return (
            <div
                style={{
                    marginBottom: isLastMain ? '12px' : '10px',
                    paddingBottom: isLastMain ? '0' : '8px',
                    borderBottom: isLastMain ? 'none' : '1px solid #e2e8f0',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '6px' }}>
                    <span style={{ fontWeight: '700', fontSize: '9.5pt', color: C.dark }}>{exp.title}</span>
                    <span style={{ fontSize: '8.25pt', fontWeight: '600', color: C.primary, whiteSpace: 'nowrap' }}>
                        {startStr} – {endStr} ({duration})
                    </span>
                </div>
                <div style={{ fontSize: '8.5pt', color: C.muted, fontWeight: '600', marginTop: '1px', marginBottom: '3px' }}>{metaStr}</div>
                {exp.description && (
                    <div style={{ fontSize: '8.25pt', color: C.body, fontStyle: 'italic', marginBottom: '4px', lineHeight: '1.4' }}>
                        {exp.description}
                    </div>
                )}
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '8.5pt', color: C.body, lineHeight: '1.4' }}>
                    {exp.bullets.map((b, i) => (
                        <li key={i} style={{ marginBottom: '2px' }}>{b}</li>
                    ))}
                </ul>
                {exp.envTechnique && (
                    <div style={{ fontSize: '7.75pt', color: C.primary, fontWeight: '500', marginTop: '3px', lineHeight: '1.35' }}>
                        <span style={{ color: C.muted, fontWeight: '600' }}>Env. Technique : </span>{exp.envTechnique}
                    </div>
                )}
            </div>
        );
    };

    const [firstExperience, ...otherExperiences] = mainExperiences;

    return (
        <div
            id="cv-pdf-template"
            aria-hidden="true"
            data-pdf-footer-label={`${personalInfo.firstName} ${personalInfo.lastName} — CV`}
            style={{
                position: 'absolute',
                left: '-9999px',
                top: '0px',
                width: '794px',
                backgroundColor: C.white,
                color: C.text,
                fontFamily: 'Arial, Helvetica, sans-serif',
                fontSize: '8.75pt',
                lineHeight: '1.4',
                padding: '28px 34px',
                boxSizing: 'border-box',
            }}
        >
            {/* ─── HEADER ─── */}
            <div
                data-pdf-block="header"
                style={{ display: 'flex', alignItems: 'center', gap: '16px', borderBottom: `2px solid ${C.primary}`, paddingBottom: '12px', marginBottom: '12px' }}
            >
                {/* Photo de profil (Cadrage net et sans écrasement) */}
                <div style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: `2px solid ${C.primary}`,
                    flexShrink: 0,
                    backgroundColor: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    <img
                        src={profileImg}
                        alt={`${personalInfo.firstName} ${personalInfo.lastName}`}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center 20%',
                            display: 'block',
                        }}
                    />
                </div>

                {/* Identité & Contact */}
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '19pt', fontWeight: '800', color: C.dark, lineHeight: 1.1 }}>
                        {personalInfo.firstName} <span style={{ color: C.primary }}>{personalInfo.lastName.toUpperCase()}</span>
                    </div>
                    <div style={{ fontSize: '10pt', fontWeight: '700', color: C.primary, marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {personalInfo.title}
                    </div>
                    <div style={{ fontSize: '8.25pt', color: C.muted, marginTop: '5px', display: 'flex', flexWrap: 'wrap', gap: '8px 14px' }}>
                        <span>✉ {personalInfo.email}</span>
                        <span>📍 {personalInfo.location}</span>
                        <span>🚗 {personalInfo.mobility}</span>
                        <span>🔗 {personalInfo.linkedin}</span>
                        <span>💻 {personalInfo.github}</span>
                    </div>
                </div>
            </div>

            {/* ─── PROFIL PROFESSIONNEL DYNAMIQUE ─── */}
            <div
                data-pdf-block="profile"
                style={{ backgroundColor: C.bgSoft, borderLeft: `3.5px solid ${C.primary}`, padding: '8px 12px', marginBottom: '12px', borderRadius: '0 4px 4px 0' }}
            >
                <div style={{ fontWeight: '700', color: C.dark, marginBottom: '3px', fontSize: '9pt' }}>PROFIL PROFESSIONNEL</div>
                <div style={{ color: C.body, fontSize: '8.5pt', lineHeight: '1.45' }}>
                    {profileSummary.full(age)}
                </div>
            </div>

            {/* ─── COMPÉTENCES CLÉS DYNAMIQUES ─── */}
            <div data-pdf-block="skills" style={{ marginBottom: '14px' }}>
                <div style={H.section}>Compétences Techniques</div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {skillCategories.map((cat) => (
                        <div key={cat.id} style={{ flex: 1, backgroundColor: C.bg, padding: '8px 10px', borderRadius: '4px' }}>
                            <div style={{ fontWeight: '700', color: C.primary, fontSize: '8.25pt', marginBottom: '5px' }}>{cat.pdfLabel}</div>
                            <ul style={{ margin: 0, paddingLeft: '14px', fontSize: '8pt', color: C.body, lineHeight: '1.4' }}>
                                {cat.skills.map((skill) => (
                                    <li key={skill} style={{ marginBottom: '2px' }}>{skill}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── EXPÉRIENCES PROFESSIONNELLES DYNAMIQUES ─── */}
            {firstExperience && (
                <div data-pdf-block={`experience-${firstExperience.id}`}>
                    <div style={H.section}>Expériences Professionnelles</div>
                    {renderExperienceCard(firstExperience, otherExperiences.length === 0)}
                </div>
            )}

            {otherExperiences.map((exp, idx) => (
                <div
                    key={exp.id}
                    data-pdf-block={`experience-${exp.id}`}
                    data-pdf-continuation-title="Expériences Professionnelles (suite)"
                >
                    {renderExperienceCard(exp, idx === otherExperiences.length - 1)}
                </div>
            ))}

            {/* Stages en 2 colonnes en bas des expériences */}
            {stageExperiences.length > 0 && (
                <div
                    data-pdf-block="experience-stages"
                    data-pdf-continuation-title="Expériences Professionnelles (suite)"
                    style={{ marginBottom: '14px' }}
                >
                    {!firstExperience && <div style={H.section}>Expériences Professionnelles</div>}
                    <div
                        style={{
                            display: 'flex',
                            gap: '12px',
                            backgroundColor: C.bgSoft,
                            padding: '8px 10px',
                            borderRadius: '4px',
                            borderLeft: `3px solid ${C.border}`,
                        }}
                    >
                        {stageExperiences.map((exp) => {
                            const duration = calculateDuration(exp.startDate, exp.endDate);
                            return (
                                <div key={exp.id} style={{ flex: 1 }}>
                                    <div style={{ fontWeight: '700', fontSize: '8.75pt', color: C.dark }}>{exp.title}</div>
                                    <div style={{ fontSize: '8pt', color: C.muted, fontWeight: '600', marginBottom: '2px' }}>
                                        {exp.company} &bull; {duration}
                                    </div>
                                    <div style={{ fontSize: '8pt', color: C.body, lineHeight: '1.35' }}>{exp.description}</div>
                                    {exp.envTechnique && (
                                        <div style={{ fontSize: '7.5pt', color: C.primary, fontWeight: '500', marginTop: '2px', lineHeight: '1.35' }}>
                                            <span style={{ color: C.muted, fontWeight: '600' }}>Env. : </span>{exp.envTechnique}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ─── FORMATION DYNAMIQUE ─── */}
            <div data-pdf-block="education" style={{ marginBottom: '14px' }}>
                <div style={H.section}>Formation</div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    {education.map((edu) => (
                        <div key={edu.id} style={{ flex: 1 }}>
                            <div style={{ fontWeight: '700', fontSize: '8.75pt', color: C.dark }}>{edu.shortTitle}</div>
                            <div style={{ fontSize: '8pt', color: C.muted, marginTop: '1px' }}>{edu.establishment}</div>
                            <div style={{ fontSize: '8pt', color: C.primary, fontWeight: '600', marginTop: '1px' }}>{edu.year}</div>
                            <div style={{ fontSize: '7.75pt', color: C.body, marginTop: '2px', lineHeight: '1.35' }}>{edu.description}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── SIDE PROJECTS DYNAMIQUES ─── */}
            {sideProjects && sideProjects.length > 0 && (
                <div data-pdf-block="side-projects" style={{ marginBottom: '14px' }}>
                    <div style={H.section}>Projets Personnels / Side Projects</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {sideProjects.map((project) => (
                            <div key={project.id} style={{ backgroundColor: C.bgSoft, padding: '7px 9px', borderRadius: '4px', borderLeft: `2.5px solid ${C.primary}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                                    <span style={{ fontWeight: '700', fontSize: '8.75pt', color: C.dark }}>{project.title}</span>
                                    {project.status && (
                                        <span style={{ fontSize: '7pt', fontWeight: '700', color: '#b45309', backgroundColor: '#fef3c7', padding: '1px 4px', borderRadius: '3px', whiteSpace: 'nowrap' }}>
                                            {project.status}
                                        </span>
                                    )}
                                </div>
                                <div style={{ fontSize: '7.75pt', color: C.primary, fontWeight: '600', marginTop: '1px' }}>{project.stack}</div>
                                <div style={{ fontSize: '8pt', color: C.body, lineHeight: '1.35', marginTop: '2px' }}>{project.description}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ─── LOISIRS ─── */}
            {hobbies && hobbies.length > 0 && (
                <div data-pdf-block="hobbies">
                    <div style={H.section}>Loisirs</div>
                    <div style={{ display: 'flex', gap: '20px', fontSize: '8.5pt', color: C.body }}>
                        {hobbies.map((hobby) => (
                            <div key={hobby.id} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ fontWeight: '700', color: C.primary }}>•</span>
                                <span><strong style={{ color: C.dark }}>{hobby.name}</strong></span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
};


export default PDFTemplate;
