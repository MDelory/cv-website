import React from 'react';
import { calculateDuration, sortByStartDateDesc } from '../utils/dateUtils';
import { Briefcase, GraduationCap, FolderGit2 } from 'lucide-react';
import { experiences, education, sideProjects } from '../data/cvData';

const ExperienceItem = ({ title, company, client, startDate, endDate, description, envTechnique, bullets }) => {
    const duration = calculateDuration(startDate, endDate || new Date());
    const endDisplay = endDate ? new Date(endDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : "Aujourd'hui";
    const startDisplay = new Date(startDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
    const techList = envTechnique
        ? envTechnique.split('·').map((item) => item.trim()).filter(Boolean)
        : [];

    return (
        <article className="experience-card">
            <div className="experience-dot" aria-hidden="true" />

            <div className="experience-card-top">
                <h3 className="experience-title">{title}</h3>
                <span className="experience-period">
                    {startDisplay} – {endDisplay} · {duration}
                </span>
            </div>

            <div className="experience-meta">
                {company && (
                    <span>
                        Entreprise : <strong>{company}</strong>
                    </span>
                )}
                {client && (
                    <span>
                        Client : <strong>{client}</strong>
                    </span>
                )}
            </div>

            {description && <p className="experience-desc">{description}</p>}

            {bullets && bullets.length > 0 && (
                <ul className="experience-bullets">
                    {bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                    ))}
                </ul>
            )}

            {techList.length > 0 && (
                <div className="tech-tags" aria-label="Environnement technique">
                    {techList.map((tech, idx) => (
                        <span key={idx} className="tech-tag">
                            {tech}
                        </span>
                    ))}
                </div>
            )}
        </article>
    );
};

const ExperienceGroup = ({ children }) => (
    <div className="experience-group">
        {children}
    </div>
);

const EducationItem = ({ title, establishment, year, description }) => (
    <div className="sidebar-card">
        <h4 className="sidebar-card-title">{title}</h4>
        <p className="sidebar-card-subtitle">{establishment}</p>
        <span className="sidebar-card-year">{year}</span>
        {description && <p className="sidebar-card-desc">{description}</p>}
    </div>
);

const SideProjectItem = ({ title, status, stack, description }) => (
    <div className="sidebar-card sidebar-card--project">
        <div className="project-header-row">
            <h4 className="sidebar-card-title" style={{ marginBottom: 0 }}>{title}</h4>
            {status && <span className="project-status-pill">{status}</span>}
        </div>
        <p className="project-stack">{stack}</p>
        {description && <p className="sidebar-card-desc">{description}</p>}
    </div>
);

const Experience = () => {
    const sortedExperiences = sortByStartDateDesc(experiences);

    const experienceGroups = sortedExperiences.reduce((groups, exp) => {
        const lastGroup = groups[groups.length - 1];
        if (lastGroup && lastGroup.company === exp.company) {
            lastGroup.items.push(exp);
        } else {
            groups.push({
                company: exp.company,
                items: [exp],
            });
        }
        return groups;
    }, []);

    return (
        <section id="experience" className="experience-section">
            <div className="container">
                <div className="section-header">
                    <span className="section-kicker">02 — Parcours</span>
                    <h2>Expérience &amp; Formation</h2>
                    <p className="section-subtitle">
                        10 ans de conception, d&apos;architecture et de mise en production sur des plateformes à forts enjeux métier (Retail, Logistique WMS, Finance, Secteur Public).
                    </p>
                </div>

                <div className="experience-layout">
                    {/* Colonne Expérience */}
                    <div>
                        <h3 className="column-heading">
                            <Briefcase size={21} color="var(--color-primary)" />
                            <span>Expérience</span>
                        </h3>

                        {experienceGroups.map((group, groupIndex) => (
                            <ExperienceGroup key={`${group.company || 'group'}-${groupIndex}`}>
                                {group.items.map((exp) => (
                                    <ExperienceItem
                                        key={exp.id}
                                        title={exp.title}
                                        company={exp.company}
                                        client={exp.client}
                                        startDate={exp.startDate}
                                        endDate={exp.endDate}
                                        description={exp.description}
                                        envTechnique={exp.envTechnique}
                                        bullets={exp.bullets}
                                    />
                                ))}
                            </ExperienceGroup>
                        ))}
                    </div>

                    {/* Colonne Formation & Side Projects */}
                    <div>
                        <h3 className="column-heading">
                            <GraduationCap size={21} color="var(--color-primary)" />
                            <span>Formation</span>
                        </h3>
                        <div className="sidebar-stack">
                            {education.map((edu) => (
                                <EducationItem
                                    key={edu.id}
                                    title={edu.title}
                                    establishment={edu.establishment}
                                    year={edu.year}
                                    description={edu.description}
                                />
                            ))}
                        </div>

                        <h3 className="column-heading" style={{ marginTop: '2.5rem' }}>
                            <FolderGit2 size={21} color="var(--color-primary)" />
                            <span>Side Projects</span>
                        </h3>
                        <div className="sidebar-stack">
                            {sideProjects.map((project) => (
                                <SideProjectItem
                                    key={project.id}
                                    title={project.title}
                                    status={project.status}
                                    stack={project.stack}
                                    description={project.description}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Experience;
