"use client";
import { useLanguage, type Lang } from "./Language";
import type { PageTarget } from "./agent/targets";
import type { MatchFit } from "./agent/match";

type Strings = {
  nav: {
    experience: string;
    research: string;
    practice: string;
    projects: string;
    education: string;
    skills: string;
    contact: string;
    closeMenu: string;
    downloadResume: string;
    openMenu: string;
  };
  hero: {
    role: string;
    openToOpportunities: string;
  };
  section: {
    experienceTitle: string;
    code: string;
    thesisTitle: string;
    projectsTitle: string;
    practiceTitle: string;
    agentTitle: string;
    educationTitle: string;
    skillsTitle: string;
    contactTitle: string;
  };
  experienceCard: {
    impact: string;
  };
  education: {
    inProgress: string;
    languagesGroup: string;
  };
  thesis: {
    advisedBy: string;
    configs: string;
    pValue: string;
    cohenD: string;
    winRate: string;
  };
  contact: {
    email: string;
  };
  viewMode: {
    technical: string;
  };
  language: {
    english: string;
    spanish: string;
  };
  viz: {
    loadingForecast: string;
    loadingAgentGraph: string;
    loadingPipeline: string;
    loadingScatter: string;
  };
  agent: {
    inputPlaceholder: string;
    send: string;
    agentLabel: string;
    traceEmpty: string;
    toolsTitle: string;
    toolsList: { name: string; desc: string }[];
    live: string;
    disclaimer: string;
    errorLine: string;
    tourQuestion: string;
    emailQuestion: string;
    sourcesLabel: string;
    targets: Record<PageTarget, string>;
    actions: { cv: string; email: string; demo: string; matchEmail: string };
    emailCard: { title: string; to: string; open: string; copy: string; copied: string };
    fit: Record<MatchFit, string>;
    openChat: string;
    closeChat: string;
    expandChat: string;
    shrinkChat: string;
    chatTab: string;
    traceTab: string;
    matchButton: string;
    matchPlaceholder: string;
    matchRun: string;
    matchCancel: string;
    matchHint: string;
    jdLabel: string;
    verdicts: { met: string; partial: string; missing: string };
    evalsTab: string;
    evalsIntro: string;
    evalsEmpty: string;
  };
  resumeHref: string;
};

const en: Strings = {
  nav: {
    experience: "Experience",
    research: "Research",
    practice: "Methods",
    projects: "Projects & clients",
    education: "Education",
    skills: "Skills",
    contact: "Contact",
    closeMenu: "Close menu",
    downloadResume: "Download resume",
    openMenu: "Open menu",
  },
  hero: {
    role: "at Itaú",
    openToOpportunities: "Open to opportunities",
  },
  section: {
    experienceTitle: "Experience",
    code: "Code",
    thesisTitle: "Master's thesis",
    projectsTitle: "Projects & clients",
    practiceTitle: "Engineering methods",
    agentTitle: "Portfolio agent",
    educationTitle: "Education",
    skillsTitle: "Skills",
    contactTitle: "Contact",
  },
  experienceCard: {
    impact: "Impact",
  },
  education: {
    inProgress: "in progress",
    languagesGroup: "Languages",
  },
  thesis: {
    advisedBy: "Advised by",
    configs: "Configurations",
    pValue: "P-value",
    cohenD: "Cohen's d",
    winRate: "Win rate vs. SMOTE",
  },
  contact: {
    email: "Email",
  },
  viewMode: {
    technical: "Technical view",
  },
  language: {
    english: "English",
    spanish: "Spanish",
  },
  viz: {
    loadingForecast: "loading forecast...",
    loadingAgentGraph: "loading agent graph...",
    loadingPipeline: "loading pipeline...",
    loadingScatter: "loading scatter...",
  },
  agent: {
    inputPlaceholder: "Ask a question…",
    send: "Send",
    agentLabel: "agent",
    traceEmpty: "Ask a question to inspect the actual tools, sources and time for that answer.",
    toolsTitle: "Available tools",
    toolsList: [
      { name: "search_cv", desc: "keyword search over every CV fact, with its source" },
      { name: "get_experience", desc: "roles, impact, stack, systems" },
      { name: "get_projects", desc: "client work: MiAutoCheck, EPE" },
      { name: "get_publications", desc: "research papers, findings and code" },
      { name: "get_thesis", desc: "results, stats, paper" },
      { name: "get_practice", desc: "how he works, with evidence" },
      { name: "get_education_and_skills", desc: "degrees, skills, languages" },
      { name: "get_profile", desc: "role, availability, contact, CV" },
      { name: "explain_case", desc: "illustrates a documented engineering decision" },
      { name: "show_section", desc: "scrolls this page to a section, card, or demo" },
      { name: "report_match", desc: "renders a job-match table" },
      { name: "draft_email", desc: "prepares an email to Benjamín" },
    ],
    live: "Live AI",
    disclaimer: "This site keeps no chat history after reload. Avoid sensitive data.",
    errorLine: "The connection dropped. Try again in a moment.",
    tourQuestion: "Give me the 30-second tour of this site.",
    emailQuestion: "Help me write to Benjamín.",
    sourcesLabel: "Sources",
    targets: {
      experience: "Experience",
      thesis: "Thesis",
      education: "Education",
      projects: "Projects & clients",
      practice: "Practices",
      skills: "Skills",
      contact: "Contact",
      "experience-itau": "Itaú",
      "experience-doctor911": "Doctor911",
      "experience-wiseconn": "WiseConn",
      "experience-unitti": "Unitti",
      "doctor911-oneclinik": "OneClinik demo",
      "doctor911-whatsapp": "WhatsApp agents demo",
      "doctor911-web": "Web agent demo",
      "doctor911-internal": "Internal agent demo",
      "project-miautocheck": "MiAutoCheck",
      "project-epe": "EPE",
      "thesis-paper": "Geometric Filtering",
      "transfer-paper": "Teach One Model",
    },
    actions: {
      cv: "Download CV",
      email: "Write to him",
      demo: "Explore WhatsApp demo",
      matchEmail: "Email about this role",
    },
    emailCard: { title: "email draft", to: "to", open: "Open in my email", copy: "Copy", copied: "Copied" },
    fit: { strong: "Strong fit", partial: "Partial fit", weak: "Weak fit" },
    openChat: "Ask the agent",
    closeChat: "Close chat",
    expandChat: "Expand chat",
    shrinkChat: "Shrink chat",
    chatTab: "Chat",
    traceTab: "Activity",
    matchButton: "Compare a job description",
    matchPlaceholder: "Paste the job description here…",
    matchRun: "Match",
    matchCancel: "Cancel",
    matchHint: "Paste a public job description without personal details. Check the evidence and gaps for each requirement.",
    jdLabel: "Job description",
    verdicts: { met: "met", partial: "partial", missing: "gap" },
    evalsTab: "Tests",
    evalsIntro: "checks passed in this run. Open a test to inspect its criteria.",
    evalsEmpty: "No published eval results yet.",
  },
  resumeHref: "/cv.pdf",
};

const es: Strings = {
  nav: {
    experience: "Experiencia",
    research: "Investigación",
    practice: "Métodos",
    projects: "Proyectos y clientes",
    education: "Educación",
    skills: "Habilidades",
    contact: "Contacto",
    closeMenu: "Cerrar menú",
    downloadResume: "Descargar CV",
    openMenu: "Abrir menú",
  },
  hero: {
    role: "en Itaú",
    openToOpportunities: "Abierto a oportunidades",
  },
  section: {
    experienceTitle: "Experiencia",
    code: "Código",
    thesisTitle: "Tesis de magíster",
    projectsTitle: "Proyectos y clientes",
    practiceTitle: "Métodos de trabajo",
    agentTitle: "Agente del portafolio",
    educationTitle: "Educación",
    skillsTitle: "Habilidades",
    contactTitle: "Contacto",
  },
  experienceCard: {
    impact: "Impacto",
  },
  education: {
    inProgress: "en curso",
    languagesGroup: "Idiomas",
  },
  thesis: {
    advisedBy: "Profesor guía:",
    configs: "Configuraciones",
    pValue: "Valor p",
    cohenD: "d de Cohen",
    winRate: "Tasa de victoria vs. SMOTE",
  },
  contact: {
    email: "Correo",
  },
  viewMode: {
    technical: "Vista técnica",
  },
  language: {
    english: "Inglés",
    spanish: "Español",
  },
  viz: {
    loadingForecast: "cargando predicción...",
    loadingAgentGraph: "cargando grafo de agentes...",
    loadingPipeline: "cargando pipeline...",
    loadingScatter: "cargando dispersión...",
  },
  agent: {
    inputPlaceholder: "Tu pregunta…",
    send: "Enviar",
    agentLabel: "agente",
    traceEmpty: "Haz una pregunta para ver las herramientas, las fuentes y el tiempo de esa respuesta.",
    toolsTitle: "Herramientas disponibles",
    toolsList: [
      { name: "search_cv", desc: "búsqueda en todo el CV, con la fuente de cada dato" },
      { name: "get_experience", desc: "roles, impacto, stack, sistemas" },
      { name: "get_projects", desc: "proyectos para clientes: MiAutoCheck, EPE" },
      { name: "get_publications", desc: "artículos, resultados y código" },
      { name: "get_thesis", desc: "resultados, estadísticas, paper" },
      { name: "get_practice", desc: "cómo trabaja, con evidencia" },
      { name: "get_education_and_skills", desc: "títulos, habilidades, idiomas" },
      { name: "get_profile", desc: "cargo, disponibilidad, contacto, CV" },
      { name: "explain_case", desc: "ilustra una decisión de ingeniería" },
      { name: "show_section", desc: "lleva la página a una sección, tarjeta o demo" },
      { name: "report_match", desc: "dibuja la tabla de match con una vacante" },
      { name: "draft_email", desc: "prepara un correo para Benjamín" },
    ],
    live: "IA en vivo",
    disclaimer: "El chat se borra al recargar. Evita incluir datos sensibles.",
    errorLine: "Se cortó la conexión. Intenta de nuevo en un momento.",
    tourQuestion: "Dame el tour de 30 segundos por este sitio.",
    emailQuestion: "Ayúdame a escribirle a Benjamín.",
    sourcesLabel: "Fuentes",
    targets: {
      experience: "Experiencia",
      thesis: "Tesis",
      education: "Educación",
      projects: "Proyectos y clientes",
      practice: "Prácticas",
      skills: "Habilidades",
      contact: "Contacto",
      "experience-itau": "Itaú",
      "experience-doctor911": "Doctor911",
      "experience-wiseconn": "WiseConn",
      "experience-unitti": "Unitti",
      "doctor911-oneclinik": "Demo OneClinik",
      "doctor911-whatsapp": "Demo agentes WhatsApp",
      "doctor911-web": "Demo del agente web",
      "doctor911-internal": "Demo agente interno",
      "project-miautocheck": "MiAutoCheck",
      "project-epe": "EPE",
      "thesis-paper": "Geometric Filtering",
      "transfer-paper": "Teach One Model",
    },
    actions: {
      cv: "Descargar CV",
      email: "Escribirle",
      demo: "Explorar demo de WhatsApp",
      matchEmail: "Escribirle por este cargo",
    },
    emailCard: { title: "borrador de correo", to: "para", open: "Abrir en mi correo", copy: "Copiar", copied: "Copiado" },
    fit: { strong: "Encaje alto", partial: "Encaje parcial", weak: "Encaje bajo" },
    openChat: "Pregúntale al agente",
    closeChat: "Cerrar chat",
    expandChat: "Agrandar chat",
    shrinkChat: "Reducir chat",
    chatTab: "Chat",
    traceTab: "Actividad",
    matchButton: "Comparar una oferta laboral",
    matchPlaceholder: "Pega aquí la descripción del cargo…",
    matchRun: "Evaluar",
    matchCancel: "Cancelar",
    matchHint: "Pega una oferta pública sin datos personales. Podrás revisar la evidencia y las brechas de cada requisito.",
    jdLabel: "Descripción del cargo",
    verdicts: { met: "cumple", partial: "parcial", missing: "brecha" },
    evalsTab: "Pruebas",
    evalsIntro: "pruebas superadas en esa ejecución. Abre una para ver los criterios.",
    evalsEmpty: "Aún no hay resultados de evals publicados.",
  },
  resumeHref: "/cv-es.pdf",
};

const STRINGS: Record<Lang, Strings> = { en, es };

export function getStrings(lang: Lang): Strings {
  return STRINGS[lang];
}

export function useT(): Strings {
  const { lang } = useLanguage();
  return STRINGS[lang];
}
