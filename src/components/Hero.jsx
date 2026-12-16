import React from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import PDFDownloadButton from './PDFDownloadButton';
import { personalInfo, heroHighlights, experiences } from '../data/cvData';
import { getAvailabilityStatus, isMissionOngoing } from '../utils/dateUtils';

const statusDotColors = {
    green: '#22c55e',
    orange: '#f59e0b',
    red: '#ef4444',
};

const Hero = () => {
    const availability = getAvailabilityStatus(experiences);
    const dotColor = statusDotColors[availability.color] || statusDotColors.green;
    const latestExp = experiences[0];
    const missionKicker = isMissionOngoing(latestExp) ? 'Mission en cours' : 'Dernière mission';

    return (
        <section id="home" className="hero-section">
            <div className="container">
                <div className="hero-grid">
                    {/* Colonne principale : positionnement Conception, Architecture & Full-Stack */}
                    <div>
                        <div className="hero-eyebrow-row">
                            <span className="availability-badge">
                                <span
                                    className="ios-led-dot"
                                    style={{ backgroundColor: dotColor }}
                                />
                                <span className="availability-label">{availability.label}</span>
                            </span>
                            <span className="hero-tag">
                                Freelance · Hauts-de-France &amp; Remote
                            </span>
                        </div>

                        <h1>
                            {personalInfo.firstName} <span>{personalInfo.lastName}</span>
                        </h1>

                        <p className="hero-role">{personalInfo.title}</p>

                        <p className="hero-lead">
                            10 ans d&apos;expérience dans la <strong>conception</strong> et l&apos;<strong>architecture</strong> d&apos;applications
                            métier critiques, du socle <strong>Java / Spring Boot</strong> jusqu&apos;aux interfaces{' '}
                            <strong>Vue.js / React</strong> et à l&apos;exploitation sur <strong>GCP</strong>.
                            À l&apos;heure où la production de code s&apos;automatise, j&apos;apporte ce qui fait la différence :
                            le cadrage du domaine, des choix techniques pérennes et un delivery fiable de bout en bout.
                        </p>

                        <div className="hero-actions">
                            <PDFDownloadButton variant="primary" />
                            <a href="#contact" className="btn btn-secondary">
                                <span>Discuter d&apos;une mission</span>
                                <ArrowUpRight size={17} />
                            </a>
                        </div>
                    </div>

                    {/* Colonne droite : fiche de synthèse exécutive */}
                    <aside className="hero-brief-card" aria-label="Synthèse du profil">
                        <div className="hero-brief-header">
                            <span className="hero-brief-title">Synthèse du profil</span>
                            <span className="hero-brief-badge">SENIOR FULL-STACK</span>
                        </div>

                        <div className="hero-metrics-grid">
                            {heroHighlights.map((item) => (
                                <div key={item.id} className="hero-metric-item">
                                    <div className="hero-metric-value">{item.value}</div>
                                    <div className="hero-metric-label">{item.label}</div>
                                </div>
                            ))}
                        </div>

                        {latestExp && (
                            <div className="hero-mission-footer">
                                <span className="hero-mission-kicker">{missionKicker}</span>
                                <span className="hero-mission-text">
                                    {latestExp.client || latestExp.company} — {latestExp.title}
                                </span>
                            </div>
                        )}
                    </aside>
                </div>
            </div>

            <a
                href="#about"
                aria-label="Faire défiler vers le bas"
                className="hero-scroll-link"
            >
                <ArrowDown size={18} />
            </a>
        </section>
    );
};

export default Hero;
