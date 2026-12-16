import React from 'react';
import { getAge, hobbies, experiences, personalInfo } from '../data/cvData';
import { getAvailabilityStatus } from '../utils/dateUtils';
import { Layers, Compass, ShieldCheck, MapPin, Car, Dumbbell, Utensils, Heart } from 'lucide-react';
import { FaChessBishop } from 'react-icons/fa6';
import profileImg from '../assets/portrait.jpg';

const hobbyIconMap = {
    Dumbbell,
    Utensils,
    FaChessBishop,
    Crown: FaChessBishop,
};

const statusConfigs = {
    green: {
        ledColor: '#22c55e',
        glow: '0 0 6px rgba(34, 197, 94, 0.5)',
    },
    orange: {
        ledColor: '#f59e0b',
        glow: '0 0 6px rgba(245, 158, 11, 0.5)',
    },
    red: {
        ledColor: '#ef4444',
        glow: '0 0 6px rgba(239, 68, 68, 0.5)',
    },
};

const About = () => {
    const age = getAge();
    const availability = getAvailabilityStatus(experiences);
    const config = statusConfigs[availability.color] || statusConfigs.green;

    return (
        <section id="about" className="about-section">
            <div className="container">
                <div className="section-header">
                    <span className="section-kicker">01 — Profil</span>
                    <h2>À propos de moi</h2>
                </div>

                <div className="about-grid">
                    {/* Colonne Gauche : Portrait, Disponibilité & Logistique */}
                    <div className="about-sidebar">
                        <div className="portrait-frame">
                            <img
                                src={profileImg}
                                alt={`${personalInfo.firstName} ${personalInfo.lastName}`}
                                className="portrait-img"
                            />
                        </div>

                        <div className="about-status-wrap">
                            <div
                                data-testid="availability-badge"
                                className="availability-badge"
                            >
                                <span
                                    data-testid="led-indicator"
                                    className="ios-led-dot"
                                    style={{
                                        backgroundColor: config.ledColor,
                                        boxShadow: config.glow,
                                    }}
                                />
                                <span className="availability-label">
                                    {availability.label}
                                </span>
                            </div>
                        </div>

                        <div className="logistics-grid">
                            <div className="logistics-card">
                                <MapPin size={20} color="var(--color-primary)" />
                                <h3>Localisation</h3>
                                <p>{personalInfo.location}</p>
                            </div>
                            <div className="logistics-card">
                                <Car size={20} color="var(--color-primary)" />
                                <h3>Mobilité</h3>
                                <p>{personalInfo.mobility}</p>
                            </div>
                        </div>
                    </div>

                    {/* Colonne Droite : Conception, Architecture & Delivery Full-Stack */}
                    <div className="about-bio">
                        <p>
                            Développeur Senior Full-Stack Freelance de {age} ans, fort de <strong>10 ans d&apos;expérience</strong> au cœur de l&apos;écosystème tech des Hauts-de-France (Retail, Logistique WMS, Document Management, Secteur Public). Mon approche privilégie la <strong>conception applicative</strong>, l&apos;<strong>architecture distribuée</strong> (DDD, Microservices, API REST, flux événementiels) et la livraison de bout en bout — du socle <strong>Java (8 → 25) / Spring Boot 3 &amp; 4</strong> aux interfaces <strong>Vue.js / React</strong>, jusqu&apos;à la mise en production sur GCP et Docker.
                        </p>
                        <p>
                            Aujourd&apos;hui, la valeur d&apos;un ingénieur senior ne réside plus dans l&apos;écriture manuelle de code répétitif — que je délègue quotidiennement aux outils et agents IA depuis ma mission chez <strong>Leroy Merlin</strong> — mais dans la <strong>pertinence des choix d&apos;architecture</strong>, la compréhension fine du domaine métier, la maîtrise de la dette technique et la fiabilité en production.
                        </p>

                        <div className="pillars-grid">
                            <div className="pillar-card">
                                <Compass size={21} color="var(--color-primary)" />
                                <h3>Architecture &amp; Conception</h3>
                                <p>DDD, Microservices &amp; modélisation de systèmes critiques</p>
                            </div>
                            <div className="pillar-card">
                                <Layers size={21} color="var(--color-primary)" />
                                <h3>Delivery Full-Stack</h3>
                                <p>Java / Spring Boot, Vue.js, React &amp; Cloud GCP</p>
                            </div>
                            <div className="pillar-card">
                                <ShieldCheck size={21} color="var(--color-primary)" />
                                <h3>Qualité &amp; Fiabilité</h3>
                                <p>Workflows IA maîtrisés, tests, sécurité &amp; observabilité</p>
                            </div>
                        </div>

                        <div className="hobbies-panel">
                            <h3 className="hobbies-heading">
                                <Heart size={18} color="var(--color-primary)" />
                                <span>Loisirs &amp; Centres d&apos;intérêt</span>
                            </h3>
                            <div className="hobbies-grid">
                                {hobbies.map((hobby) => {
                                    const Icon = hobbyIconMap[hobby.icon] || Heart;
                                    return (
                                        <div
                                            key={hobby.id}
                                            data-testid={`hobby-card-${hobby.id}`}
                                            className="hobby-card"
                                        >
                                            <div className="hobby-icon">
                                                <Icon size={17} />
                                            </div>
                                            <span className="hobby-name">{hobby.name}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
