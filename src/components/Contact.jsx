import React from 'react';
import { Mail } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import PDFDownloadButton from './PDFDownloadButton';
import { personalInfo } from '../data/cvData';

const Contact = () => {
    return (
        <section id="contact" className="contact-section">
            <div className="container">
                <div className="contact-panel">
                    <div>
                        <span className="section-kicker">04 — Contact</span>
                        <h2>Me Contacter</h2>
                        <p className="contact-lead">
                            Un enjeu d&apos;architecture, une refonte Full-Stack ou un besoin de renfort senior dans les Hauts-de-France ou en remote ? Échangeons directement sur votre contexte et vos objectifs.
                        </p>
                    </div>

                    <div className="contact-actions-col">
                        <div className="contact-cta-group">
                            <a href={`mailto:${personalInfo.email}`} className="btn">
                                <Mail size={18} />
                                <span>Contactez-moi</span>
                            </a>
                            <PDFDownloadButton variant="primary" />
                        </div>

                        <div className="contact-socials">
                            <a
                                href="https://github.com/MDelory?tab=repositories"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Profil GitHub de Martin Delory (ouvre dans un nouvel onglet)"
                                className="social-link"
                            >
                                <FaGithub size={18} />
                                <span>GitHub</span>
                            </a>
                            <a
                                href="https://fr.linkedin.com/in/martin-delory"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Profil LinkedIn de Martin Delory (ouvre dans un nouvel onglet)"
                                className="social-link"
                            >
                                <FaLinkedin size={18} />
                                <span>LinkedIn</span>
                            </a>
                        </div>
                    </div>
                </div>

                <footer className="site-footer">
                    <p>© {new Date().getFullYear()} {personalInfo.firstName} {personalInfo.lastName} — Développeur Senior Full-Stack Freelance</p>
                    <p>Hauts-de-France · {personalInfo.email}</p>
                </footer>
            </div>
        </section>
    );
};

export default Contact;
