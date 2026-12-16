import { calculateAge, sortByStartDateDesc } from '../utils/dateUtils';

export const personalInfo = {
    firstName: 'Martin',
    lastName: 'Delory',
    title: 'Développeur Senior Full-Stack — Conception, Architecture & Delivery',
    email: 'delorymartin@gmail.com',
    location: 'Métropole Lilloise',
    mobility: 'Permis B — Véhiculé',
    linkedin: 'linkedin.com/in/martin-delory',
    github: 'github.com/MDelory',
    birthDate: '1993-08-12',
};

export const getAge = () => calculateAge(personalInfo.birthDate);

export const heroHighlights = [
    {
        id: 'experience',
        value: '10 ans',
        label: 'Conception & évolution de systèmes métier critiques',
    },
    {
        id: 'architecture',
        value: 'Architecture',
        label: 'DDD, Microservices, flux événementiels (Kafka / GCP)',
    },
    {
        id: 'fullstack',
        value: 'Full-Stack',
        label: 'Java 8 → 25 · Spring Boot 3 & 4 · Vue.js / React',
    },
    {
        id: 'delivery',
        value: 'Delivery maîtrisé',
        label: 'Exécution accélérée par l’IA, qualité & fiabilité prod',
    },
];

export const profileSummary = {
    short: (age) =>
        `Développeur Senior Full-Stack Freelance, âgé de ${age} ans, avec 10 ans d’expérience dans les Hauts-de-France. J’interviens avant tout sur la conception, l’architecture distribuée et le delivery de bout en bout (Java / Spring Boot, Vue.js / React, GCP), en m’appuyant au quotidien sur l’IA pour accélérer l’exécution tout en garantissant la qualité, la sécurité et la pérennité des systèmes.`,

    full: (age) =>
        `Développeur Senior Full-Stack Freelance, âgé de ${age} ans, avec 10 ans d’expérience sur des systèmes métier critiques à fort volume (Retail, Logistique WMS, Document Management, Secteur Public). Mon intervention se concentre sur la conception applicative, l’architecture distribuée (DDD, Microservices, API REST, flux événementiels) et le delivery end-to-end — du socle Java (8 à 25, Spring Boot 3 & 4) aux interfaces Vue.js / React et au déploiement GCP / Docker. En déléguant au quotidien l’implémentation répétitive aux outils et agents IA depuis ma mission chez Leroy Merlin, je concentre mon expérience senior sur les choix d’architecture, la modélisation métier, la performance SQL (Oracle / PostgreSQL / Redis), l’observabilité et la fiabilité en production.`
};

export const skillCategories = [
    {
        id: 'fullstack',
        title: 'Architecture & Full-Stack',
        pdfLabel: 'ARCHITECTURE & FULL-STACK',
        pdfKeywords: [
            'Conception applicative', 'DDD', 'Architecture distribuée', 'Microservices', 'API REST',
            'Java 8 à 25', 'Spring Boot 3 & 4', 'Vue.js', 'React', 'JavaScript / TypeScript',
            'HTML5 / CSS3', 'Clean Code', 'Tests (JUnit, Mockito, TDD, Vitest)', 'PHP / Symfony', 'Apache Velocity'
        ],
        skills: [
            'Conception applicative · DDD · Architecture distribuée',
            'Java 8 → 25 · Spring Boot 3 & 4 · Spring Framework',
            'Vue.js · React · JavaScript / TypeScript · HTML5 / CSS3',
            'Microservices · API REST · Architectures événementielles',
            'Clean Code · Design Patterns · Tests (JUnit, Mockito, TDD, Vitest)',
            'PHP / Symfony · Apache Velocity (Manhattan Proactive)'
        ]
    },
    {
        id: 'database',
        title: 'Données & Performance',
        pdfLabel: 'DONNÉES & PERFORMANCE',
        pdfKeywords: [
            'PostgreSQL', 'Oracle', 'Redis (cache distribué)', 'MySQL / MariaDB',
            'Liquibase', 'Modélisation de données métier', 'Optimisation SQL & indexation'
        ],
        skills: [
            'PostgreSQL · Oracle',
            'Redis · Cache distribué',
            'MySQL / MariaDB',
            'Liquibase · Versioning & migrations de schémas',
            'Modélisation de données métier',
            'Optimisation SQL, indexation & performances',
        ]
    },
    {
        id: 'devops',
        title: 'Cloud, DevOps & Production',
        pdfLabel: 'CLOUD, DEVOPS & PRODUCTION',
        pdfKeywords: [
            'GCP (Cloud Run, GKE, Pub/Sub, IAM, Storage, Secret Manager)', 'Docker',
            'Kafka', 'Debezium', 'CI/CD', 'GitHub Actions', 'Datadog', 'Dynatrace',
            'Sonar', 'OAuth2 / JWT', 'Agile / Scrum', 'MCO / Support N3'
        ],
        skills: [
            'GCP — Cloud Run · GKE · Pub/Sub · IAM · Storage · Secret Manager',
            'Docker · Kafka · Debezium',
            'CI/CD · GitHub Actions',
            'Datadog · Dynatrace · Observabilité & supervision',
            'Sonar · Qualité logicielle & analyse statique',
            'OAuth2 · JWT · Sécurité API · Agile / Scrum · MCO / N3',
        ]
    },
    {
        id: 'ai',
        title: 'IA & Ingénierie Augmentée',
        pdfLabel: 'IA & INGÉNIERIE AUGMENTÉE',
        badge: 'Pratique quotidienne',
        pdfKeywords: [
            'Agents de code & copilotes IA (usage quotidien depuis Leroy Merlin)',
            'Context & Prompt Engineering', 'Protocoles MCP',
            'Génération de tests & refactoring assistés', 'Revue critique senior (sécurité, qualité, dette)'
        ],
        skills: [
            'Orchestration d’agents de code & copilotes au quotidien (depuis Leroy Merlin)',
            'Context & Prompt Engineering orienté spécifications et architecture',
            'Délégation maîtrisée de l’implémentation, des tests et du refactoring',
            'Protocoles MCP & automatisation de workflows d’ingénierie',
            'Revue critique senior : audit sécurité, dette technique & maintenabilité',
            'Prototypage fonctionnel rapide & documentation technique vivante'
        ]
    }
];

export const experiences = sortByStartDateDesc([
    {
        id: 'leroymerlin',
        title: 'Développeur Full-Stack Senior',
        company: 'Portage salarial',
        client: 'Leroy Merlin',
        startDate: '2026-10-01',
        endDate: '',
        description:
            "Équipe WMS Platform — Conception et migration des systèmes de gestion d'entrepôt vers une solution SaaS mutualisée (trajectoire de 50 entrepôts cross-BU et multi-pays à horizon 5–6 ans), sur un périmètre Full-Stack à forts enjeux de résilience et de performance.",
        envTechnique:
            'Java 25 · Spring Boot 4 · Vue.js · Microservices · REST · Kafka · WMS Manhattan · GCP (GKE / Pub/Sub) · Docker · PostgreSQL · Liquibase · Workflows IA & MCP · CI/CD · Sonar · Datadog · Debezium',
        bullets: [
            "Conception et architecture Full-Stack d'une plateforme de flux backend Java 25 / Spring Boot 4 (WMS) et de son interface front-end de monitoring en Vue.js, dimensionnée pour une montée en charge vers 50 entrepôts multi-BU et internationaux.",
            "Mise en place d'une architecture événementielle sur GCP (GKE, Kafka, Pub/Sub, Debezium) avec conteneurisation Docker et suivi de performance Datadog.",
            "Intégration quotidienne d'agents et d'outils IA dans le cycle de livraison (génération de code/tests, revues, documentation) afin de concentrer l'effort sur le cadrage, l'architecture et la fiabilité.",
            "Conception de packs d'extension pour la solution Manhattan (Manhattan Proactive).",
            "Optimisation des accès PostgreSQL (modélisation, requêtes, indexation) et industrialisation des pipelines CI/CD avec contrôles Sonar."
        ]
    },
    {
        id: 'kiabi',
        title: 'Développeur Senior Backend Java & Microservices',
        company: 'NTICO',
        client: 'KIABI',
        startDate: '2024-02-11',
        endDate: '2026-09-11',
        description:
            "Équipe BackOffice Web — Périmètre financier de la commande (paiement, fidélité, chiffre d'affaires, certification de factures) couvrant l'ensemble des clients Web multi-pays (plusieurs centaines de milliers de commandes annuelles) au sein d'un écosystème Microservices Retail.",
        envTechnique:
            'Java 17 & 21 · Spring Boot 3 & 4 · Microservices · REST · GCP (Cloud Run / GKE / Pub/Sub / IAM / Secret Manager) · Docker · Oracle · PostgreSQL · CI/CD · Sonar · Datadog · Dynatrace · Talend',
        bullets: [
            "Conception et développement d'API REST backend pour des services stratégiques (paiement, fidélité, facturation) traitant plusieurs centaines de milliers de commandes Web annuelles à l'international.",
            "Déploiement et exploitation de microservices sur GCP (Cloud Run, GKE, Pub/Sub) avec conteneurisation Docker.",
            "Optimisation des accès aux données Oracle/PostgreSQL (requêtes, indexation) et suivi des performances via Datadog & Dynatrace.",
            "Industrialisation des livraisons via pipelines CI/CD, contrôles Sonar et flux SI avec Talend."
        ]
    },

    {
        id: 'yzee',
        title: 'Développeur Senior Backend Java',
        company: 'NTICO',
        client: 'Yzee Service',
        startDate: '2022-03-01',
        endDate: '2024-02-10',
        description:
            "Équipe Intégration & Export — Périmètre Document Management (ingestion, valorisation, règles métier et diffusion de documents multiformats).",
        envTechnique:
            'Java 8 / 11 / 17 · Spring Boot 3 · Microservices · REST · Redis · Python · PostgreSQL · Docker · Sonar · Talend',
        bullets: [
            "Conception et développement d'API REST et de microservices Java / Spring Boot 3 pour le traitement et la diffusion de documents.",
            "Mise en œuvre d'un cache distribué Redis pour accélérer les requêtes à fort volume et soulager PostgreSQL.",
            "Modernisation applicative (migration Java 8/11 vers 17), conteneurisation Docker, scripts Python et suivi de production (N3)."
        ]
    },

    {
        id: 'capdemat',
        title: 'Développeur Full Stack & Référent Technique',
        company: 'Quadra-Informatique',
        client: 'Centre de Services Secteur Public (CAPDEMAT)',
        startDate: '2018-01-01',
        endDate: '2022-02-21',
        description:
            "Prise en charge à 360° d'applications métier du secteur public (du besoin au déploiement), avec évolution vers le rôle de référent technique.",
        envTechnique:
            'PHP · Symfony · HTML/CSS · JavaScript · SQL · API REST · Web Services SOAP · Administration Linux · CRM',
        bullets: [
            "Recueil des besoins, audits techniques et rédaction des spécifications fonctionnelles & techniques.",
            "Conception, développement et sécurisation d'applications Web et d'API REST / Web Services SOAP (PHP, Symfony) inter-SI.",
            "Intégration et personnalisation de solutions métier / CRM (SuiteCRM, WordPress) et de modules décisionnels.",
            "Définition des stratégies de tests, administration des serveurs Linux, déploiements et accompagnement technique de l'équipe."
        ]
    },

    {
        id: 'weldom',
        title: 'Développeur Full Stack',
        company: 'Quadra-Informatique',
        client: "Weldom (Clermont-de-l'Oise)",
        startDate: '2017-02-01',
        endDate: '2017-12-31',
        description:
            "Mission Logistique & WMS — Reporting opérationnel, suivi d'activité d'entrepôt et étiquetage logistique.",
        envTechnique:
            'WMOS · HTML/CSS · JavaScript/jQuery · SQL · JasperReports · ZPL',
        bullets: [
            "Développement de tableaux de bord et d'états automatisés avec JasperReports pour le suivi logistique.",
            "Conception et optimisation de maquettes d'étiquettes d'expédition ZPL à haute cadence.",
            "Interfaçage et requêtage SQL sur le WMS WMOS (stocks, inventaires, préparation de commandes)."
        ]
    },

    {
        id: 'norauto',
        title: 'Développeur Stagiaire',
        company: 'Norauto International',
        client: null,
        startDate: '2016-04-01',
        endDate: '2016-06-06',
        description:
            "Développement de l'application Web interne d'aide à la décision « Magic Wheel » au sein d'une équipe Agile / Scrum.",
        envTechnique:
            'PHP · HTML/CSS · JavaScript/jQuery · SQL · Agile / Scrum',
        bullets: [
            "Développement du module Web interne Magic Wheel en PHP, JavaScript/jQuery, HTML5/CSS3 et SQL.",
            "Participation aux cérémonies Agile / Scrum (Sprint Planning, Daily, Rétrospectives)."
        ]
    },

    {
        id: 'bailly',
        title: 'Développeur Stagiaire',
        company: 'Bailly Courouble Logistique',
        client: null,
        startDate: '2015-04-01',
        endDate: '2015-06-06',
        description:
            "Conception et développement d'un module centralisé de gestion des utilisateurs et des habilitations en architecture MVC.",
        envTechnique:
            'PHP · HTML/CSS · JavaScript/jQuery · SQL · MVC',
        bullets: [
            "Conception de l'architecture MVC et développement du module de gestion des utilisateurs et des habilitations.",
            "Modélisation de la base de données relationnelle et sécurisation de la gestion des comptes."
        ]
    }
]);

export const education = [
    {
        id: 'bts-sio',
        title: 'BTS SIO (Services Informatiques aux Organisations)',
        shortTitle: 'BTS SIO — Option SLAM',
        establishment: 'Lycée Gaston Berger — Lille',
        year: '2014 – 2016',
        description: 'Option Solutions Logicielles et Applications Métiers (SLAM).'
    },
    {
        id: 'bts-muc',
        title: 'BTS MUC (Management des Unités Commerciales)',
        shortTitle: 'BTS MUC',
        establishment: 'CEPRECO — Roubaix',
        year: '2012 – 2014',
        description: 'Alternance dans la grande distribution.'
    },
    {
        id: 'bac-es',
        title: 'Baccalauréat ES (Économique & Social)',
        shortTitle: 'Baccalauréat ES',
        establishment: 'L.I.C.P. — Tourcoing',
        year: '2011',
        description: 'Spécialité Mathématiques.'
    }
];

export const hobbies = [
    {
        id: 'sport',
        name: 'Sport',
        icon: 'Dumbbell'
    },
    {
        id: 'cuisine',
        name: 'Cuisine',
        icon: 'Utensils'
    },
    {
        id: 'echecs',
        name: 'Échecs',
        icon: 'FaChessBishop'
    }
];

export const sideProjects = [
    {
        id: 'doc-generator',
        title: 'docGenerator',
        status: 'En cours de développement',
        stack: 'React · Vite · Java · Google OAuth2',
        description:
            'Génération automatique de documentation technique à partir des sources applicatives, avec interface React/Vite et backend Java sécurisé via Google OAuth2.',
        category: 'Full Stack'
    },
    {
        id: 'briefme',
        title: 'BriefMe',
        status: null,
        stack: 'Java 21 · Spring Boot · RSS Feeds · Mail',
        description:
            "Service backend d'agrégation et de filtrage de flux RSS permettant l'envoi automatisé de résumés d'actualités par e-mail.",
        category: 'Backend Java'
    },
    {
        id: 'cv-react',
        title: 'Site CV (Version React)',
        status: null,
        stack: 'React 19 · Vite · Vitest · CSS3',
        description:
            'Application Web responsive servant de vitrine technique et de CV en ligne, avec export PDF dynamique et tests automatisés.',
        category: 'Web App'
    }
];
