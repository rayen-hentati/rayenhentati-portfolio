export type Lang = 'en' | 'fr';

export type StationId =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'contact';

export interface LocalizedText {
  en: string;
  fr: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: LocalizedText;
  period: string;
  context: LocalizedText;
  highlight?: LocalizedText;
  description: LocalizedText;
  bullets: { en: string[]; fr: string[] };
  stack: string[];
  accent: 'cyan' | 'amber' | 'emerald';
  interactiveType?: 'textrack' | 'signcare';
}

export interface SkillGroup {
  id: string;
  title: LocalizedText;
  busCode: string;
  accent: 'cyan' | 'amber' | 'emerald' | 'violet';
  items: { name: string; tag?: string }[];
}

export interface ExperienceItem {
  id: string;
  role: LocalizedText;
  org: string;
  location: string;
  period: string;
  type: 'work' | 'edu';
  details: LocalizedText;
}

export const PROFILE = {
  name: 'Rayen Hentati',
  handle: 'GII_OS // v2.6',
  title: {
    en: 'Industrial Computer Engineering Student (GII)',
    fr: 'Élève Ingénieur en Génie Informatique Industrielle (GII)',
  },
  school: "ENET'Com Sfax",
  location: {
    en: 'Tunis / Sfax, Tunisia',
    fr: 'Tunis / Sfax, Tunisie',
  },
  phone: '+216 95 749 440',
  email: 'hentatirayen01@gmail.com',
  github: 'https://github.com/rayen-hentati',
  linkedin: 'https://www.linkedin.com/in/rayen-hentati/',
  availability: {
    en: 'Seeking Internship: Robotics · IoT · Applied AI',
    fr: 'Recherche Stage : Robotique · IoT · IA Appliquée',
  },
  bio: {
    en: "2nd-year Engineering student in Industrial Computer Engineering (GII) at ENET'Com Sfax, holding a Bachelor's in Electrical Engineering (Automation & Industrial Computing) and certified SOLIDWORKS CAD Design Associate. Hands-on experience in embedded systems, industrial IoT (TexTrack), and applied AI (SignCare).",
    fr: "Élève ingénieur en 2ème année de Génie Informatique Industrielle (GII) à l'ENET'Com (Sfax), titulaire d'une Licence en Génie Électrique (Automatisme et Informatique Industrielle) et certifié SOLIDWORKS CAD Design Associate. Expérience concrète en systèmes embarqués, IoT industriel (TexTrack) et IA appliquée (SignCare).",
  },
};

export const NAV_ITEMS: { id: StationId; code: string; label: LocalizedText }[] = [
  { id: 'overview', code: '00', label: { en: 'Digital Twin', fr: 'Jumeau 3D' } },
  { id: 'profile', code: '01', label: { en: 'Operator', fr: 'Profil' } },
  { id: 'projects', code: '02', label: { en: 'Systems', fr: 'Projets' } },
  { id: 'skills', code: '03', label: { en: 'Architecture', fr: 'Compétences' } },
  { id: 'experience', code: '04', label: { en: 'Timeline', fr: 'Parcours' } },
  { id: 'contact', code: '05', label: { en: 'Uplink', fr: 'Contact' } },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'textrack',
    title: 'TexTrack',
    subtitle: {
      en: 'Industry 4.0 Smart Supervision System for Automotive Textiles',
      fr: "Système IoT de Supervision Intelligente pour l'Industrie Textile Automobile",
    },
    period: '2023 – 2024',
    context: {
      en: 'FRACAMA SARL · ISET Radès · Final-Year Project',
      fr: 'FRACAMA SARL · ISET Radès · Stage de Fin de Parcours',
    },
    description: {
      en: 'End-to-end Industry 4.0 traceability and real-time production & energy monitoring platform bridging ESP32 hardware nodes with computer vision and an AI operator assistant.',
      fr: "Plateforme Industrie 4.0 de traçabilité et de suivi temps réel de production et consommation énergétique reliant des nœuds ESP32 à la vision par ordinateur et un assistant IA.",
    },
    bullets: {
      en: [
        'Hardware architecture: ESP32 nodes acquiring RFID (MFRC522), energy (PZEM-004T), presence (PIR), climate (DHT22) & lighting (LDR) via MQTT.',
        'Software pipeline: Node-RED flow orchestration, Python/OpenCV QR & barcode vision processing, MySQL centralization & Flask REST API.',
        'Integrated a contextual AI conversational chatbot assisting shop-floor operators and supervisors.',
      ],
      fr: [
        "Architecture matérielle : microcontrôleurs ESP32 pour l'acquisition RFID (MFRC522), énergie (PZEM-004T), présence (PIR), climat (DHT22) et éclairage (LDR) via MQTT.",
        "Architecture logicielle : orchestration Node-RED, traitement d'image Python/OpenCV, base MySQL et API REST Flask.",
        "Intégration d'un assistant IA conversationnel pour l'aide contextuelle des opérateurs et administrateurs.",
      ],
    },
    stack: ['ESP32', 'MQTT', 'RFID MFRC522', 'Node-RED', 'Python', 'OpenCV', 'Flask', 'MySQL'],
    accent: 'cyan',
    interactiveType: 'textrack',
  },
  {
    id: 'signcare',
    title: 'SignCare',
    subtitle: {
      en: 'Smart Hospital Assistant — Tunisian Sign Language AI & IoT Vitals',
      fr: 'Assistant Hospitalier Intelligent — IA Langue des Signes & IoT Médical',
    },
    period: 'Nov 2026',
    context: {
      en: 'Health Hackathon · Team Project',
      fr: 'Health Hackathon · Projet en Équipe',
    },
    highlight: {
      en: 'My Role: Built the AI Sign-Recognition Model',
      fr: 'Mon Rôle : Conception du modèle IA de reconnaissance des signes',
    },
    description: {
      en: 'Connected hospital room system empowering deaf and mute patients to communicate with medical staff while continuously monitoring vital signs and IV fluid levels.',
      fr: 'Système hospitalier connecté permettant aux patients sourds et muets de communiquer avec le personnel médical tout en surveillant les constantes vitales et le niveau de perfusion.',
    },
    bullets: {
      en: [
        'Built the AI vision model translating static and dynamic Tunisian Sign Language gestures into real-time text for nurses.',
        'ESP32 node monitors heart rate/SpO₂ (MAX30102), ECG (AD8232), motion (MPU6050) & IV bottle level (FSR402) with OLED + buzzer alerts.',
        'Wi-Fi telemetry streamed to a Flask + MySQL + Three.js 3D room dashboard deployed on Vercel.',
      ],
      fr: [
        'Développement du modèle IA traduisant les signes tunisiens statiques et dynamiques en texte temps réel pour le personnel soignant.',
        'Nœud ESP32 surveillant fréquence cardiaque/SpO₂ (MAX30102), ECG (AD8232), mouvement (MPU6050) et niveau de perfusion (FSR402) avec alertes OLED/buzzer.',
        'Télémétrie Wi-Fi vers un tableau de bord Flask, MySQL et vue 3D Three.js déployé sur Vercel.',
      ],
    },
    stack: ['Applied AI', 'Computer Vision', 'ESP32', 'MAX30102', 'AD8232', 'Flask', 'Three.js', 'Vercel'],
    accent: 'emerald',
    interactiveType: 'signcare',
  },
  {
    id: 'robotics',
    title: 'Robotics & Hackathons',
    subtitle: {
      en: 'Autonomous Competition Robots & AI/IoT Rapid Prototyping',
      fr: 'Robots de Compétition Autonomes & Prototypage Rapide IA/IoT',
    },
    period: '2023 – 2026',
    context: {
      en: 'National Robotics Competitions & Tech Hackathons',
      fr: 'Compétitions Nationales de Robotique & Hackathons Technologiques',
    },
    description: {
      en: 'Design, CAD modeling (SolidWorks), embedded C/Python programming, and team prototyping of competition robots and connected AI/IoT systems, plus mentoring students as a Robotics Trainer.',
      fr: 'Conception mécanique (SolidWorks), programmation embarquée C/Python et prototypage en équipe de robots de compétition et systèmes IA/IoT, ainsi que formation de jeunes en robotique.',
    },
    bullets: {
      en: [
        'Mechanical CAD & kinematic design using SolidWorks (CSWA certified) and 3DSwymer.',
        'Embedded control loops in C / Python on Arduino, ESP32 & Raspberry Pi Pico.',
        'Certified Robotics Trainer at TryAngle Academy (2023).',
      ],
      fr: [
        'Conception CAO et cinématique sous SolidWorks (certifié CSWA) et 3DSwymer.',
        'Boucles de contrôle embarquées en C / Python sur Arduino, ESP32 et Raspberry Pi Pico.',
        'Formateur certifié en Robotique à TryAngle Academy (2023).',
      ],
    },
    stack: ['SolidWorks', 'C', 'Python', 'Arduino', 'RPi Pico', 'Proteus', 'TIA Portal'],
    accent: 'amber',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'embedded',
    busCode: 'BUS_01 // EMBEDDED & IOT',
    title: { en: 'Embedded Systems & IoT', fr: 'Systèmes Embarqués & IoT' },
    accent: 'cyan',
    items: [
      { name: 'ESP32', tag: 'Wi-Fi / BLE' },
      { name: 'Arduino' },
      { name: 'Raspberry Pi Pico' },
      { name: 'MQTT Protocol' },
      { name: 'RFID MFRC522' },
      { name: 'DHT22 / PIR / LDR' },
      { name: 'PZEM-004T' },
      { name: 'C / Python / Java' },
    ],
  },
  {
    id: 'ai',
    busCode: 'BUS_02 // AI & VISION',
    title: { en: 'Applied AI & Computer Vision', fr: 'IA Appliquée & Vision' },
    accent: 'emerald',
    items: [
      { name: 'Deep Learning', tag: 'NVIDIA Cert.' },
      { name: 'OpenCV' },
      { name: 'Sign Recognition' },
      { name: 'Conversational AI' },
      { name: 'MATLAB' },
    ],
  },
  {
    id: 'automation',
    busCode: 'BUS_03 // AUTOMATION & CAD',
    title: { en: 'Industrial Automation & CAD', fr: 'Automatisme & CAO' },
    accent: 'amber',
    items: [
      { name: 'TIA Portal (PLC)' },
      { name: 'SolidWorks', tag: 'CSWA' },
      { name: 'LabVIEW' },
      { name: 'Proteus / Fritzing' },
      { name: '3DSwymer' },
    ],
  },
  {
    id: 'software',
    busCode: 'BUS_04 // DATA & WEB',
    title: { en: 'Backend, Data & 3D Web', fr: 'Backend, Données & Web 3D' },
    accent: 'violet',
    items: [
      { name: 'Flask (REST API)' },
      { name: 'Node-RED' },
      { name: 'MySQL' },
      { name: 'Three.js' },
      { name: 'REST / HTTP' },
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'enetcom',
    role: {
      en: 'Engineering Cycle — Industrial Computer Engineering (GII), 2nd Year',
      fr: 'Cycle Ingénieur — Génie Informatique Industrielle (GII), 2ème année',
    },
    org: "ENET'Com — École Nationale d'Électronique et des Télécommunications",
    location: 'Sfax, Tunisia',
    period: '2026 – 2028',
    type: 'edu',
    details: {
      en: 'Core focus on embedded systems, industrial automation, robotics, and applied artificial intelligence.',
      fr: 'Spécialisation en systèmes embarqués, automatisme industriel, robotique et intelligence artificielle appliquée.',
    },
  },
  {
    id: 'mpidiria',
    role: {
      en: 'Professional Master MP-IDIRIA (CS, Robotics & AI) — Year 1 Validated',
      fr: 'Mastère Professionnel MP-IDIRIA (Informatique, Robotique & IA) — 1ère année validée',
    },
    org: 'Université',
    location: 'Tunisia',
    period: '2025 – 2026',
    type: 'edu',
    details: {
      en: 'Advanced coursework in robotics kinematics, intelligent systems, and applied AI.',
      fr: 'Approfondissement en robotique, systèmes intelligents et intelligence artificielle appliquée.',
    },
  },
  {
    id: 'poste',
    role: {
      en: 'Advanced Internship (Stage de Perfectionnement)',
      fr: 'Stage de Perfectionnement',
    },
    org: 'La Poste Tunis Carthage',
    location: 'Tunis, Tunisia',
    period: '2024',
    type: 'work',
    details: {
      en: 'Hands-on industrial and IT infrastructure exposure in a high-throughput national logistics & service hub.',
      fr: "Immersion technique et opérationnelle au sein d'une infrastructure logistique et informatique nationale.",
    },
  },
  {
    id: 'fracama',
    role: {
      en: 'Final-Year Project Intern — TexTrack IoT Platform',
      fr: 'Stagiaire PFE Licence — Plateforme IoT TexTrack',
    },
    org: 'FRACAMA SARL',
    location: 'Tunisia',
    period: '2023 – 2024',
    type: 'work',
    details: {
      en: 'Designed and validated an Industry 4.0 production & energy supervision prototype with ESP32, MQTT, Node-RED, OpenCV, Flask & MySQL.',
      fr: "Conception et validation d'un prototype Industrie 4.0 de supervision production/énergie (ESP32, MQTT, Node-RED, OpenCV, Flask, MySQL).",
    },
  },
  {
    id: 'airbus',
    role: {
      en: 'Initiation Internship (Stage d’Initiation)',
      fr: "Stage d'Initiation",
    },
    org: 'Aviation and Aerospace Component Manufacturing (Airbus)',
    location: 'Mghira, Tunisia',
    period: '2023',
    type: 'work',
    details: {
      en: 'First industrial immersion in aerospace manufacturing standards, quality processes, and precision production.',
      fr: 'Première immersion industrielle dans les standards aéronautiques, processus qualité et production de précision.',
    },
  },
  {
    id: 'iset',
    role: {
      en: "Bachelor's in Electrical Engineering — Automation & Industrial Computing",
      fr: 'Licence en Génie Électrique — Automatisme et Informatique Industrielle',
    },
    org: 'ISET Radès',
    location: 'Radès, Tunisia',
    period: '2022 – 2025',
    type: 'edu',
    details: {
      en: 'Strong foundation in PLCs (TIA Portal), industrial electronics, instrumentation, and embedded control.',
      fr: 'Formation solide en automates programmables (TIA Portal), électronique industrielle, instrumentation et contrôle embarqué.',
    },
  },
];

export const CERTIFICATIONS = [
  { name: 'Fundamentals of Deep Learning', issuer: 'NVIDIA', year: '2026' },
  { name: '3DSwymer Associate', issuer: 'Dassault Systèmes', year: '2025' },
  { name: 'SOLIDWORKS CAD Design Associate (CSWA)', issuer: 'Dassault Systèmes', year: '2024' },
  { name: 'Formateur en Robotique', issuer: 'TryAngle Academy', year: '2023' },
];

export const CLUBS = [
  {
    id: 'ieee-enetcom',
    name: "IEEE ENET'Com Student Branch",
    role: { en: 'Active Member', fr: 'Membre Actif' },
    url: 'https://enetcom.ieee.tn/',
  },
  {
    id: 'robotek-iset',
    name: 'Robotek ISET Radès',
    role: { en: 'Robotics Club Member', fr: 'Membre Club Robotique' },
    url: 'https://www.facebook.com/profile.php?id=100064146724272',
  },
];

export const ROBOTICS_COMPETITIONS = [
  {
    id: 'ir-organizer',
    role: { en: 'Organizer', fr: 'Organisateur' },
    title: 'IR 2.0 · IR 3.0 · IR 4.0',
    org: 'Robotek ISET Radès',
  },
  {
    id: 'robotbattle',
    role: { en: 'Organizer', fr: 'Organisateur' },
    title: 'RobotBattle',
    org: 'Fédération Tunisienne de Robotique (FTR)',
  },
  {
    id: 'participant',
    role: { en: 'Competitor', fr: 'Participant' },
    title: {
      en: 'Line Follower & All-Terrain Robot',
      fr: 'Robot Suiveur de Ligne & Tout-Terrain',
    },
    org: {
      en: 'National & Inter-Club Robotics Competitions',
      fr: 'Compétitions Nationales & Inter-Clubs de Robotique',
    },
  },
];
