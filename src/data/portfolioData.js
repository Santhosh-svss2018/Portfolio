export const NAV_LINKS = [
  { id: 'home', href: '#home', label: 'Home' },
  { id: 'about', href: '#about', label: 'About' },
  { id: 'skills', href: '#skills', label: 'Skills' },
  { id: 'projects', href: '#projects', label: 'Projects' },
  { id: 'certificates', href: '#certificates', label: 'Certificates' },
  { id: 'contact', href: '#contact', label: 'Contact' }
];

export const HERO_ROLES = [
  'Full Stack Web Developer',
  'Tech Team @ JM Creations',
  'Frontend Engineer',
  'CSE Undergrad @ Jeppiaar',
  'Python & GenAI Builder',
  'Creative UI/UX Designer'
];

export const STATS = [
  { number: 'Remote', label: 'JM Creations Tech Team' },
  { number: '16+', label: 'Certifications' },
  { number: '4+', label: 'Internships' },
  { number: '5+', label: 'Deployed Web Projects' },
  { number: '100%', label: 'Responsive & Clean Code' }
];

export const ABOUT_HIGHLIGHTS = [
  {
    icon: '⚡',
    title: 'Modern Web Stack',
    desc: 'Semantic HTML5, CSS Grid/Flexbox, JavaScript ES6+'
  },
  {
    icon: '🤖',
    title: 'AI & GenAI Integration',
    desc: 'Prompt engineering & AI-assisted development'
  },
  {
    icon: '📱',
    title: 'Responsive Design',
    desc: 'Mobile-first, cross-browser compatibility'
  },
  {
    icon: '🚀',
    title: 'Rapid Deployment',
    desc: 'Version control with Git, Vercel & Netlify CI/CD'
  }
];

export const EXPERIENCE_CARDS = [
  {
    id: 'education',
    icon: 'graduation',
    title: 'Bachelor of Engineering (B.E.)',
    org: 'Computer Science and Engineering',
    descLines: [
      { strong: 'Jeppiaar Engineering College', text: ', Chennai' },
      {
        text: 'Affiliated to Anna University. Strong focus on Data Structures, Web Technologies, Database Management, and Object-Oriented Systems.'
      }
    ]
  },
  {
    id: 'jm-creations',
    icon: 'briefcase',
    title: 'Member of Technical Team',
    org: 'JM Creations • Remote Position (Currently Active)',
    descLines: [
      {
        text: 'Contributing as a member of the technical team on end-to-end web applications, responsive user interfaces, full-stack features, and production deliverables in a remote setting.'
      }
    ]
  },
  {
    id: 'location',
    icon: 'location',
    title: 'Location & Availability',
    org: 'Chennai, Tamil Nadu, India',
    descLines: [
      {
        text: 'Available for full-time opportunities, software engineering roles, and freelance client engagements globally.'
      }
    ]
  }
];

export const SKILL_CATEGORIES = [
  {
    id: 'frontend',
    icon: '💻',
    title: 'Frontend Engineering',
    skills: [
      {
        name: 'HTML5',
        level: 'Advanced',
        img: 'files/html5-logo-image-logo-html-7.png',
        alt: 'HTML5'
      },
      {
        name: 'CSS3 & Modern Styling',
        level: 'Advanced',
        img: 'files/CSS-Logo-2011.png',
        alt: 'CSS3'
      },
      {
        name: 'JavaScript (ES6+)',
        level: 'Proficient',
        img: 'files/png-javascript-badge-picture-8.png',
        alt: 'JavaScript'
      },
      {
        name: 'Responsive UI / UX',
        level: 'Advanced',
        svgIcon: 'monitor'
      }
    ]
  },
  {
    id: 'backend',
    icon: '🐍',
    title: 'Programming & Backend',
    skills: [
      {
        name: 'Python Programming',
        level: 'Proficient',
        img: 'files/Python-Logo-PNG-Image.png',
        alt: 'Python'
      },
      {
        name: 'Data Structures & OOP',
        level: 'Intermediate',
        svgIcon: 'code'
      },
      {
        name: 'REST APIs & Fetch',
        level: 'Intermediate',
        svgIcon: 'rss'
      }
    ]
  },
  {
    id: 'ai',
    icon: '✨',
    title: 'AI & Emerging Tech',
    skills: [
      {
        name: 'Generative AI (GenAI)',
        level: 'Certified',
        svgIcon: 'spark'
      },
      {
        name: 'AI Prompt Engineering',
        level: 'Certified',
        svgIcon: 'prompt'
      },
      {
        name: 'Python for Data Science',
        level: 'Certified',
        svgIcon: 'chart'
      }
    ]
  },
  {
    id: 'tools',
    icon: '🛠️',
    title: 'Tools & Workflow',
    skills: [
      {
        name: 'Git & GitHub Workflow',
        level: 'Proficient',
        svgIcon: 'github'
      },
      {
        name: 'Vercel & Render Deploy',
        level: 'Advanced',
        svgIcon: 'layers'
      },
      {
        name: 'Adobe After Effects / Media',
        level: 'Certified',
        svgIcon: 'film'
      }
    ]
  }
];

export const PROJECTS = [
  {
    id: 'foreign-rental',
    tag: 'Rental Platform',
    img: 'files/Passage India Rental Platform Showcase.png',
    alt: 'Foreigners Rental Accommodation Web App',
    title: 'Foreigners Rental Accommodation',
    desc: 'A modern accommodation and rental platform designed to assist international visitors and expats in discovering and booking verified properties with intuitive filters and location browsing.',
    techStack: ['HTML5', 'CSS3 Glassmorphism', 'JavaScript ES6', 'Render Deployment', 'Responsive UI'],
    voiceAriaLabel: 'Listen to Foreign Rental Accommodation audio narration',
    liveUrl: 'https://pass-g11c.onrender.com//',
    repoUrl: 'https://github.com/Santhosh-svss2018'
  },
  {
    id: 'polar-energy',
    tag: 'IoT & CleanTech AI',
    img: 'files/Polar-Energy AI Arctic Dashboard.png',
    alt: 'Smart Energy Management System for Polar Research Stations',
    title: 'Smart Energy Management System for Polar Research Stations',
    desc: 'An intelligent IoT & AI-powered digital twin platform designed for remote polar research stations. Features real-time microgrid telemetry, renewable energy harvest optimization (Solar/Wind/Battery), predictive load dispatch curves, and autonomous anomaly detection.',
    techStack: [
      'IoT Telemetry',
      'AI Predictive Analytics',
      'Chart.js / Data Viz',
      'Modern JavaScript',
      'Vercel Deployment'
    ],
    voiceAriaLabel: 'Listen to Smart Energy Management System audio narration',
    liveUrl: 'https://polar-l9uq.vercel.app/',
    repoUrl: 'https://github.com/Santhosh-svss2018/Polar'
  },
  {
    id: 'edumanage',
    tag: 'Student Management System',
    img: 'files/EduManage_ Modern University Management.png',
    alt: 'Student Management System',
    title: 'Student Management System',
    desc: 'A modern student management platform designed to help educational institutions efficiently manage students, faculty, attendance, marks, analytics, reports, and AI-powered academic insights through a secure role-based system.',
    techStack: ['React.js', 'Tailwind CSS', 'Vite', 'Lucide Icons', 'Vercel Deployment'],
    voiceAriaLabel: 'Listen to Student Management System audio narration',
    liveUrl: 'https://student-management-system-virid-three.vercel.app/students',
    repoUrl: 'https://github.com/Santhosh-svss2018/student-management-system'
  },
  {
    id: 'internconnect',
    tag: 'AI & Career Tech',
    img: 'files/InternConnect AI_ Four Roles, One Journey.png',
    alt: 'InternConnect AI Internship Management Portal',
    title: 'InternConnect AI – Internship Portal',
    desc: 'InternConnect AI is a full-stack, enterprise-grade Internship Management Portal built with React + Vite, FastAPI, and MongoDB Atlas, featuring Google Gemini AI Career Coaching, role-based access control, task tracking, and real-time application pipelines.',
    techStack: ['React.js', 'FastAPI', 'MongoDB Atlas', 'Gemini AI', 'Tailwind CSS', 'Vercel & Render'],
    voiceAriaLabel: 'Listen to InternConnect AI audio narration',
    liveUrl: 'https://intern-portal-wheat-beta.vercel.app/',
    repoUrl: 'https://github.com/Santhosh-svss2018/intern-portal'
  },
  {
    id: 'showcase-portfolio',
    tag: 'Personal Showcase',
    img: 'files/Neon Developer Portfolio Showcase.png',
    alt: 'Interactive Portfolio Platform',
    title: 'Interactive Developer Showcase',
    desc: 'An ultra-fast, responsive web application highlighting engineering achievements, real-time client-side interactive modals, category filtering, and optimized Lighthouse scores.',
    techStack: ['HTML5 Semantic', 'Pure CSS Tokens', 'Vanilla JS', 'Vercel', 'SEO Optimized'],
    voiceAriaLabel: 'Listen to Interactive Developer Showcase audio narration',
    liveUrl: 'https://santhoshportfolio-pi.vercel.app/',
    repoUrl: 'https://github.com/Santhosh-svss2018/Portfolio'
  }
];

export const CERT_FILTERS = [
  { value: 'all', label: 'All (16)' },
  { value: 'web', label: 'Web (4)' },
  { value: 'internships', label: 'Internships (4)' },
  { value: 'ai', label: 'AI & Data Science (2)' },
  { value: 'events', label: 'Events (6)' }
];

export const CERTIFICATES = [
  {
    id: 'yuvaintern',
    category: 'internships',
    tag: 'Internship',
    title: 'Junior Full Stack Developer Intern',
    modalTitle: 'Junior Full Stack Developer Intern',
    issuer: 'YuvaIntern • NSDC (PDF Available)',
    modalIssuer: 'YuvaIntern (Approved by NSDC)',
    img: 'files/CompletionLetter-01.jpg',
    alt: 'YuvaIntern Junior Full Stack Developer Internship Certificate',
    pdf: 'files/CompletionLetter.pdf'
  },
  {
    id: 'kodbud',
    category: 'internships',
    tag: 'Internship',
    title: 'Web Development Internship',
    modalTitle: 'Web Development Internship',
    issuer: 'Kodbud • AICTE & MSME Approved',
    modalIssuer: 'Kodbud (Approved by AICTE & MSME)',
    img: 'files/1786293041659.jpeg',
    alt: 'Kodbud Web Development Internship Certificate'
  },
  {
    id: 'zeonx',
    category: 'internships',
    tag: 'Internship',
    title: 'Full Stack Developer Intern',
    modalTitle: 'Full Stack Developer Intern',
    issuer: 'Zeonx Solutions • MSME & Startup India (PDF Available)',
    modalIssuer: 'Zeonx Solutions (Approved by MSME & #startupindia)',
    img: 'files/ZXI-2026-2016 - Certificate - ZXI-2026-2016-01.jpg',
    alt: 'Zeonx Solutions Full Stack Developer Internship Certificate - ZXI-2026-2016',
    pdf: 'files/ZXI-2026-2016 - Certificate - ZXI-2026-2016.pdf'
  },
  {
    id: 'jm-creations-intern',
    category: 'internships',
    tag: 'Internship',
    title: 'Web Development Internship',
    modalTitle: 'Web Development Internship',
    issuer: 'JM Creations',
    modalIssuer: 'JM Creations',
    img: 'files/WhatsApp Image 2026-10-19 at 6.50.33 PM.jpeg',
    alt: 'JM Creations Web Development Internship Certificate'
  },
  {
    id: 'python-data-science',
    category: 'ai',
    tag: 'AI & Data Science',
    title: 'Python for Data Science',
    modalTitle: 'Python for Data Science',
    issuer: 'Verified Certificate (PDF Available)',
    modalIssuer: 'Certification Partner',
    img: 'files/Python for Data Science-01.jpg',
    alt: 'Python for Data Science Certificate',
    pdf: 'files/Python for Data Science.pdf'
  },
  {
    id: 'infosys-python',
    category: 'web',
    tag: 'Programming',
    title: 'Infosys - Basics of Python',
    modalTitle: 'Basics of Python',
    issuer: 'Infosys Springboard',
    modalIssuer: 'Infosys Springboard',
    img: 'files/infosys-Basics of python-01.jpg',
    alt: 'Infosys Basics of Python Certificate'
  },
  {
    id: 'novitech-web',
    category: 'web',
    tag: 'Web Development',
    title: 'Novitech - Web Development',
    modalTitle: 'Web Development',
    issuer: 'Novitech R&D',
    modalIssuer: 'Novitech R&D',
    img: 'files/novitech.jpeg',
    alt: 'Novitech Web Development Certificate'
  },
  {
    id: 'outskill-genai',
    category: 'ai',
    tag: 'AI & Emerging Tech',
    title: 'Outskill - Generative AI (GenAI)',
    modalTitle: 'Generative AI (GenAI)',
    issuer: 'Outskill (PDF Available)',
    modalIssuer: 'Outskill',
    img: 'files/Outskill GenAI-01.jpg',
    alt: 'Outskill GenAI Certificate',
    pdf: 'files/Outskill GenAI.pdf'
  },
  {
    id: 'letsupgrade-html-css',
    category: 'web',
    tag: 'Web Development',
    title: 'HTML & CSS Bootcamp',
    modalTitle: 'HTML & CSS Bootcamp',
    issuer: 'LetsUpgrade (PDF Available)',
    modalIssuer: 'LetsUpgrade',
    img: 'files/Lets-Upgrade HTML&CSS Bootcamp-01.jpg',
    alt: 'LetsUpgrade HTML & CSS Bootcamp',
    pdf: 'files/Lets-Upgrade HTML&CSS Bootcamp.pdf'
  },
  {
    id: 'letsupgrade-js',
    category: 'web',
    tag: 'Web Development',
    title: 'JavaScript Essentials Bootcamp',
    modalTitle: 'JavaScript Bootcamp',
    issuer: 'LetsUpgrade (PDF Available)',
    modalIssuer: 'LetsUpgrade',
    img: 'files/Lets-Upgrade JavaScript-01.jpg',
    alt: 'LetsUpgrade JavaScript Bootcamp',
    pdf: 'files/Lets-Upgrade JavaScript.pdf'
  },
  {
    id: 'after-effect',
    category: 'events',
    tag: 'Technical Event',
    title: 'The After Effects',
    modalTitle: 'After Effects Workshop',
    issuer: 'Jeppiaar Engineering College',
    modalIssuer: 'Jeppiaar Engineering College',
    img: 'files/After Effect.jpeg',
    alt: 'After Effect Certificate'
  },
  {
    id: 'tech-cipher',
    category: 'events',
    tag: 'Technical Event',
    title: 'Tech Cipher Competition',
    modalTitle: 'Tech Cipher Competition',
    issuer: 'Jeppiaar Engineering College',
    modalIssuer: 'Jeppiaar Engineering College',
    img: 'files/Tech Cipher.jpeg',
    alt: 'Tech Cipher Certificate'
  },
  {
    id: 'refactorx',
    category: 'events',
    tag: 'Technical Event',
    title: 'RefactorX Technical Event',
    modalTitle: 'RefactorX Event',
    issuer: 'Jeppiaar Engineering College',
    modalIssuer: 'Jeppiaar Engineering College',
    img: 'files/RefactorX.jpg',
    alt: 'RefactorX Certificate'
  },
  {
    id: 'ai-prompting',
    category: 'events',
    tag: 'Symposium',
    title: 'AI Prompting Challenge',
    modalTitle: 'AI Prompting Competition',
    issuer: 'Loyola-ICAM College of Engg (LICET)',
    modalIssuer: 'Loyola-ICAM College of Engineering',
    img: 'files/AI Prompting.png',
    alt: 'AI Prompting Certificate'
  },
  {
    id: 'technical-connections',
    category: 'events',
    tag: 'Symposium',
    title: 'Technical Connections',
    modalTitle: 'Technical Connections Event',
    issuer: 'Loyola-ICAM College of Engg (LICET)',
    modalIssuer: 'Loyola-ICAM College of Engineering',
    img: 'files/Tecnical Connections.png',
    alt: 'Technical Connections Certificate'
  },
  {
    id: 'cipherax',
    category: 'events',
    tag: 'Technical Event',
    title: 'Cipherax',
    modalTitle: 'Cipherax Technical Symposium',
    issuer: 'Jeppiaar Engineering College',
    modalIssuer: 'Jeppiaar Engineering College',
    img: 'files/cipherax.jpeg',
    alt: 'Cipherax Certificate'
  }
];
