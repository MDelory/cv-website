import React from 'react';
import { Layers, BrainCircuit, Database, Shield, Server } from 'lucide-react';
import { skillCategories } from '../data/cvData';

const iconMap = {
    fullstack: Layers,
    backend: Server,
    ai: BrainCircuit,
    database: Database,
    devops: Shield,
};

const SkillCard = ({ icon, title, skills, badge }) => {
    const Icon = icon;
    return (
        <article className="skill-card">
            <div className="skill-card-header">
                <div className="skill-card-identity">
                    <div className="skill-icon-box" aria-hidden="true">
                        <Icon size={21} />
                    </div>
                    <h3 className="skill-card-title">{title}</h3>
                </div>
                {badge && <span className="skill-card-badge">{badge}</span>}
            </div>

            <ul className="skill-list">
                {skills.map((skill, index) => (
                    <li key={index}>
                        <span className="skill-bullet" aria-hidden="true" />
                        <span>{skill}</span>
                    </li>
                ))}
            </ul>
        </article>
    );
};

const Skills = () => {
    return (
        <section id="skills" className="skills-section">
            <div className="container">
                <div className="section-header">
                    <span className="section-kicker">03 — Expertise</span>
                    <h2>Compétences Techniques</h2>
                    <p className="section-subtitle">
                        Une maîtrise transverse orientée conception, architecture distribuée, données, Cloud GCP et ingénierie augmentée par l&apos;IA.
                    </p>
                </div>

                <div className="skills-grid">
                    {skillCategories.map((cat) => {
                        const Icon = iconMap[cat.id] || Server;
                        return (
                            <SkillCard
                                key={cat.id}
                                icon={Icon}
                                title={cat.title}
                                skills={cat.skills}
                                badge={cat.badge}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Skills;
