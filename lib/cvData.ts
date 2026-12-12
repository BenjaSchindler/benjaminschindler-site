// Pure data module: no "use client" directive, so it can be imported from
// server code (the agent API route) and from client components alike.
export type Lang = "en" | "es";

export type Role = {
  company: string;
  title: string;
  current?: boolean;
  period: string;
  bullets: string[];
  viz?: "forecasting" | "agent-graph" | "nl2sql";
  stack?: string[];
};

export type Experience = {
  systems?: (Project & { id: "oneclinik" | "web" })[];
  company: string;
  period: string;
  impact?: string;
  summary?: string;
  highlights?: string[];
  roles: Role[];
  viz?: "forecasting" | "agent-graph" | "nl2sql";
  stack: string[];
  link?: string;
};

export type Profile = {
  name: string;
  title: string;
  subtitle: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  bio: string;
};

export type Education = {
  institution: string;
  degree: string;
  progress: number;
  note?: string;
};

export type Project = {
  name: string;
  context: string; // e.g. "Client work"
  tagline: string;
  description: string;
  stack: string[];
  highlights: string[];
};

export type PracticeArea = {
  id: "harness" | "prompts" | "retrieval" | "evals";
  title: string;
  project: string;
  definition: string;
  evidence: string[];
};

export type ThesisResultId =
  | "soft-weighting"
  | "binary-filter"
  | "smote"
  | "eda"
  | "inverse-trans";

export type ThesisResult = {
  id: ThesisResultId;
  method: string;
  delta: number;
  isOurs: boolean;
};

export type Paper = {
  title: string;
  authors: string[];
  date: string;
  url: string;
  pdfUrl: string;
  codeUrl?: string;
  venue: string;
  summary: string;
  details?: string;
};

export type Thesis = {
  paper: Paper;
  title: string;
  subtitle: string;
  advisor: string;
  institution: string;
  date: string;
  abstract: string;
  results: ThesisResult[];
  stats: {
    configs: number;
    pValue: string;
    cohenD: number;
    winRate: string;
    macroF1: { ours: number; smote: number };
  };
};

export type Skills = Record<string, string[]>;
export type LanguagesList = Array<{ name: string; level: string }>;

export type DataSet = {
  profile: Profile;
  experience: Experience[];
  projects: Project[];
  practice: PracticeArea[];
  education: Education[];
  transferPaper: Paper;
  thesis: Thesis;
  skills: Skills;
  languages: LanguagesList;
};

const transferPaper = {
  title: "Teach One Model, Read It in Another: Moving Fine-Tuned Facts Between LLMs Without Training",
  authors: ["Benjamín Schindler"],
  date: "2026-12-09",
  venue: "arXiv · Preprint",
  url: "https://arxiv.org/abs/2612.15723",
  pdfUrl: "https://arxiv.org/pdf/2612.15723",
  codeUrl: "https://github.com/BenjaSchindler/teach-one-read-another",
};

function itauExperience(lang: Lang): Experience {
  const es = lang === "es";
  const period = es ? "Nov 2026 – Presente" : "Nov 2026 – Present";
  return {
    company: "Itaú",
    period,
    summary: es
      ? "Diseño la arquitectura de sistemas internos de IA e implemento agentes que colaboran bajo estrictos controles de seguridad."
      : "I design the architecture for internal AI systems and build agents that work together under strict security controls.",
    highlights: es
      ? [
          "Conecto agentes entre sí con A2A y los integro con herramientas internas mediante MCP y gateways.",
          "Adapto el contexto que recibe la IA a cada entorno de desarrollo para facilitar el trabajo de los ingenieros de software.",
        ]
      : [
          "I connect agents to one another via A2A and to internal tools through MCP and gateways.",
          "I give AI tools context specific to each development environment to support software engineers.",
        ],
    stack: ["A2A", "MCP", "Gateways"],
    roles: [{
      company: "Itaú",
      title: "Senior AI Engineer",
      current: true,
      period,
      bullets: es
        ? [
            "Defino y aplico arquitecturas de IA agéntica para sistemas internos con requisitos estrictos de seguridad.",
            "Implemento sistemas multiagente con A2A para la comunicación entre agentes, MCP para el acceso a herramientas y gateways para gestionar las conexiones.",
            "Configuro qué contexto reciben las herramientas de IA según el entorno en el que trabajan los ingenieros de software.",
          ]
        : [
            "I define and implement agentic AI architectures for internal systems with strict security requirements.",
            "I build multi-agent systems using A2A for communication between agents, MCP for tool access and gateways to manage connections.",
            "I configure what context AI tools receive based on the environment software engineers are working in.",
          ],
    }],
  };
}

// English
const dataEn: DataSet = {
  transferPaper: {
    ...transferPaper,
    summary: "I taught a language model facts about fictional people and transferred its internal representations to other models. Without additional training, those models recalled 16–25% of the facts, compared with at most 10% in control tests.",
    details: "I trained LoRA adapters to classify statements as true or false, then mapped the activations at each name into another model. I counted a fact as recalled when the taught value ranked first among 32 options. The transfer narrowly met the preregistered criteria.",
  },
  "profile": {
    "name": "Benjamín Schindler",
    "title": "Senior AI Engineer",
    "subtitle": "Master of Science in Data Science",
    "location": "Santiago, Chile",
    "email": "benjamin.schindlerv@gmail.com",
    "phone": "+56 9 5627 9434",
    "linkedin": "https://www.linkedin.com/in/benjamin-schindler-92881a2b2/",
    "github": "https://github.com/BenjaSchindler",
    "bio": "I build secure multi-agent systems and work with Doctor911 as a freelance AI engineer. I also study how language models store and transfer facts."
  },
  "experience": [
    itauExperience("en"),
    {
      "company": "Doctor911",
      "period": "Mar 2025 – Present",
      "impact": "Our AI products contributed to a tenfold increase in web traffic and to company profitability.",
      "summary": "As CTO, I led a three-person product team. I built four assistants for WhatsApp and two for the website. The two web assistants have handled over 19,000 messages.",
      "highlights": [
        "With OneClinik, patients record a question and receive a video reply from a doctor.",
        "I built an internal search tool that respects each employee’s permissions across Drive, Gmail, Jira and Asana."
      ],
      "systems": [
        {
          "id": "oneclinik",
          "name": "OneClinik",
          "context": "Doctor911",
          "tagline": "Asynchronous video consultations on the web",
          "description": "Patients record their questions. The agent summarizes the case. A doctor reviews it and replies with a video and notes in the patient portal.",
          "stack": ["Next.js", "React", "Supabase"],
          "highlights": [
            "Video recording, case review, and replies in one workflow.",
            "The agent prepares a summary for the doctor to review.",
            "WhatsApp and email notifications connect each stage."
          ]
        },
        {
          "id": "web",
          "name": "Web agent",
          "context": "Doctor911",
          "tagline": "Test search, recommendations and order tracking",
          "description": "Two agents handle catalog search and support. A separate service turns health profiles into explained test recommendations.",
          "stack": [
            "LangGraph",
            "FastAPI",
            "Gemini",
            "Supabase",
            "BM25",
            "Vertex AI Evaluation"
          ],
          "highlights": [
            "Hybrid catalog search combines embeddings and BM25 with reciprocal rank fusion (RRF).",
            "A form-based service recommends packs using the health profile and catalog, with structured LLM output.",
            "Authenticated support retrieves the user’s order status, payments, medical order PDFs, and exam reviews.",
            "An evaluation harness records tool use and checks service scope, safety, and response style."
          ]
        }
      ],
      "viz": "agent-graph",
      "stack": [
        "LangGraph",
        "FastAPI",
        "Vertex AI",
        "Cloud Run",
        "Gemini Live",
        "MCP"
      ],
      "roles": [
        {
          "company": "Doctor911",
          "title": "Freelance AI Engineer",
          "current": true,
          "period": "Nov 2026 – Present",
          "bullets": []
        },
        {
          "company": "Doctor911",
          "title": "Chief Technology Officer (CTO)",
          "period": "Jan 2026 – Nov 2026",
          "bullets": [
            "Led a product team of two engineers and a UX/UI designer.",
            "Built a Gemini Live voice assistant that answers product questions and makes recommendations.",
            "Built a lab-results reader with Cloud Vision OCR that, when values fall outside normal ranges, points patients to the right specialist and consultation.",
            "Built an internal RAG assistant with Vertex AI Search across Drive, Gmail, Jira, and Asana, respecting each user's access permissions.",
            "Added Vector Search over curated manuals, code, and policies, with a shared retrieval endpoint for agents.",
            "Built an internal agent for team coordination and recurring operational tasks.",
            "Developed an MCP server connecting agents to RAG and internal tools, including Asana ticket management, and unifying GPT, Claude, and Gemini behind one interface.",
            "Before each release, I tested retrieval accuracy (recall@k), answer faithfulness and agent runtime against reference cases.",
            "I led AI strategy at Doctor911, selected for ChileMass Emprende 2026."
          ]
        },
        {
          "company": "Doctor911",
          "title": "AI Engineer",
          "period": "Mar 2025 – Jan 2026",
          "bullets": [
            "Built four WhatsApp agents and two web agents with LangGraph and FastAPI; the web agents have handled over 19,000 messages.",
            "Built RAG and XGBoost exam recommenders as shared tools for the agents.",
            "Integrated Meta Flows, catalogs, and Transbank payments.",
            "Combined AI agents with business rules and medical review for clinical approvals.",
            "Deployed the platform on GCP Cloud Run with production monitoring."
          ]
        }
      ]
    },
    {
      "company": "WiseConn Latam",
      "period": "Sep 2024 – Mar 2025",
      "impact": "I built and deployed irrigation forecasting models on AWS and brought together data from several departments.",
      "viz": "forecasting",
      "stack": [
        "Transformers",
        "LSTM",
        "CNN",
        "AWS SageMaker",
        "S3",
        "PyTorch"
      ],
      "roles": [
        {
          "company": "WiseConn Latam",
          "title": "Data Science Intern",
          "period": "Sep 2024 – Mar 2025",
          "bullets": [
            "Built CNN forecasting models for irrigation and classifiers for solar installations.",
            "Deployed models on SageMaker and S3 with validation and metric tracking.",
            "Led a cross-department data governance initiative."
          ]
        }
      ]
    },
    {
      "company": "Unitti",
      "period": "Jul 2022 – Jul 2024",
      "impact": "I automated processing for 85% of invoices. The monthly close went from eight days to three.",
      "viz": "nl2sql",
      "stack": [
        "Python",
        "Flask",
        "PostgreSQL",
        "LLMs",
        "Azure",
        "GCP"
      ],
      "roles": [
        {
          "company": "Unitti",
          "title": "Jr AI Engineer",
          "period": "Jul 2022 – Jul 2024",
          "bullets": [
            "Automated extraction and reconciliation of about 800 PDF invoices per month.",
            "Reduced processing time from ten minutes to under one minute per document.",
            "Built an NL-to-SQL app and improved queries using feedback from users.",
            "Developed Python APIs over PostgreSQL with automated tests."
          ]
        }
      ]
    }
  ],
  "projects": [
    {
      "name": "MiAutoCheck",
      "context": "Client work",
      "tagline": "Multimodal, multi-agent used-vehicle valuation API",
      "description": "I built an API that estimates the value of a used car from photos and market prices, then generates a PDF report.",
      "stack": [
        "LangGraph",
        "FastAPI",
        "GPT-5-mini",
        "Anthropic",
        "Tavily",
        "Railway"
      ],
      "highlights": [
        "A vision agent inspects the vehicle from photos.",
        "Five research agents compare prices, reliability, recalls, costs, and competitors.",
        "A supervisor consolidates the findings into a report."
      ]
    },
    {
      "name": "EPE",
      "context": "Client work",
      "tagline": "Workplace emotional well-being platform",
      "description": "I built tools for a workplace well-being app that suggest exercises based on how people feel, flag signs of crisis and remove personal details.",
      "stack": [
        "FastAPI",
        "React Native",
        "React",
        "OpenAI",
        "Langfuse",
        "PostgreSQL"
      ],
      "highlights": [
        "Crisis detection and personal-data redaction.",
        "Versioned prompts with per-user A/B assignment.",
        "LLM-as-judge evaluations and drift monitoring in Langfuse."
      ]
    }
  ],
  "practice": [
    {
      "id": "harness",
      "title": "Agents and business rules",
      "project": "Doctor911",
      "definition": "Four WhatsApp agents share tools for sales, support, and orders.",
      "evidence": [
        "Payments and booking follow explicit business rules.",
        "Clinical approvals require medical review."
      ]
    },
    {
      "id": "prompts",
      "title": "Prompt experiments",
      "project": "EPE",
      "definition": "Each user is assigned to a versioned prompt for A/B comparison.",
      "evidence": [
        "Versioning identifies the prompt behind each response.",
        "Langfuse records responses for evaluation."
      ]
    },
    {
      "id": "retrieval",
      "title": "Search with access controls",
      "project": "Doctor911",
      "definition": "Two retrieval paths serve the same RAG endpoint.",
      "evidence": [
        "Vertex AI Search respects each user’s access permissions.",
        "Vector Search retrieves from a curated document corpus."
      ]
    },
    {
      "id": "evals",
      "title": "Response evaluation",
      "project": "EPE",
      "definition": "LLM-as-judge evaluations track response quality in Langfuse.",
      "evidence": [
        "Compare results across prompt versions.",
        "Monitor changes in quality over time."
      ]
    }
  ],
  "education": [
    {
      "institution": "Universidad Adolfo Ibáñez",
      "degree": "Master of Science in Data Science",
      "progress": 1,
      "note": "Thesis defended with Maximum Distinction: LLM-based data augmentation."
    },
    {
      "institution": "Universidad Adolfo Ibáñez",
      "degree": "Software Engineering",
      "progress": 1
    },
    {
      "institution": "Universidad Adolfo Ibáñez",
      "degree": "Industrial Engineering",
      "progress": 1
    }
  ],
  "thesis": {
    "paper": {
      "title": "Geometric Filtering of LLM-Generated Samples for Few-Shot Text Classification",
      "authors": ["Benjamín Schindler", "Gonzalo A. Ruz"],
      "date": "2026-08-14",
      "url": "https://arxiv.org/abs/2608.13866",
      "pdfUrl": "https://arxiv.org/pdf/2608.13866",
      "venue": "IEEE LACCI 2026",
      "summary": "We extended my thesis evaluation to 13 datasets and over 6,700 configurations. Geometric filtering improved macro-F1 by 2.61 percentage points over SMOTE."
    },
    "title": "Data Augmentation with LLMs",
    "subtitle": "Geometric Filtering for Few-shot Text Classification",
    "advisor": "Prof. Gonzalo Ruz",
    "institution": "Master of Science in Data Science · UAI",
    "date": "April 2026",
    "abstract": "I evaluated synthetic training examples by their position in embedding space. Soft weighting improved macro-F1 by 2.25 percentage points over SMOTE across 3,675 configurations.",
    "results": [
      {
        "id": "soft-weighting",
        "method": "Soft weighting",
        "delta": 2.25,
        "isOurs": true
      },
      {
        "id": "binary-filter",
        "method": "Binary filter",
        "delta": 2.11,
        "isOurs": true
      },
      {
        "id": "smote",
        "method": "SMOTE (ref.)",
        "delta": 0,
        "isOurs": false
      },
      {
        "id": "eda",
        "method": "EDA",
        "delta": -0.22,
        "isOurs": false
      },
      {
        "id": "inverse-trans",
        "method": "Back-translation",
        "delta": -0.19,
        "isOurs": false
      }
    ],
    "stats": {
      "configs": 3675,
      "pValue": "< 0.0001",
      "cohenD": 0.74,
      "winRate": "83.8%",
      "macroF1": {
        "ours": 73.49,
        "smote": 71.24
      }
    }
  },
  "skills": {
    "Programming": [
      "Python",
      "TypeScript",
      "SQL"
    ],
    "ML & AI": [
      "PyTorch",
      "XGBoost",
      "LangGraph",
      "LangChain",
      "A2A",
      "MCP",
      "RAG"
    ],
    "Cloud": [
      "GCP (Vertex AI, Cloud Run)",
      "AWS (SageMaker, S3)",
      "Azure"
    ],
    "Web": [
      "FastAPI",
      "React",
      "Next.js",
      "Flask"
    ],
    "Data": [
      "PostgreSQL",
      "NoSQL",
      "Vector DBs"
    ],
    "DevOps": [
      "Linux",
      "CI/CD",
      "Monitoring",
      "Docker"
    ],
    "Evaluation": [
      "Langfuse",
      "LLM-as-judge",
      "A/B testing"
    ]
  },
  "languages": [
    {
      "name": "Spanish",
      "level": "Native"
    },
    {
      "name": "English",
      "level": "Advanced"
    },
    {
      "name": "German",
      "level": "Basic"
    }
  ]
};

// Español
const dataEs: DataSet = {
  transferPaper: {
    ...transferPaper,
    summary: "Enseñé a un modelo de lenguaje datos sobre personas ficticias. Al transferir sus representaciones internas a otros modelos, estos recordaron entre el 16 y el 25 % de los datos sin entrenamiento adicional. En las pruebas de control, el máximo fue del 10 %.",
    details: "Entrené adaptadores LoRA para clasificar afirmaciones como verdaderas o falsas. Transferí las activaciones asociadas a cada nombre y medí si el modelo receptor ponía el dato aprendido en primer lugar entre 32 opciones. La transferencia cumplió por poco los criterios prerregistrados.",
  },
  "profile": {
    "name": "Benjamín Schindler",
    "title": "Senior AI Engineer",
    "subtitle": "Magíster en Ciencia de Datos",
    "location": "Santiago, Chile",
    "email": "benjamin.schindlerv@gmail.com",
    "phone": "+56 9 5627 9434",
    "linkedin": "https://www.linkedin.com/in/benjamin-schindler-92881a2b2/",
    "github": "https://github.com/BenjaSchindler",
    "bio": "Desarrollo sistemas multiagente seguros y colaboro con Doctor911 como ingeniero de IA freelance. También investigo cómo los modelos de lenguaje almacenan y transfieren información."
  },
  "experience": [
    itauExperience("es"),
    {
      "company": "Doctor911",
      "period": "Mar 2025 – Presente",
      "impact": "Nuestros productos de IA contribuyeron a que el tráfico web se multiplicara por diez y a que la empresa alcanzara la rentabilidad.",
      "summary": "Como CTO, lideré un equipo de producto de tres personas. Desarrollé cuatro asistentes para WhatsApp y dos para la web. Los asistentes web han atendido más de 19.000 mensajes.",
      "highlights": [
        "En OneClinik, los pacientes graban su consulta y reciben la respuesta del médico en video.",
        "Creé un buscador interno que respeta los permisos de cada persona en Drive, Gmail, Jira y Asana."
      ],
      "systems": [
        {
          "id": "oneclinik",
          "name": "OneClinik",
          "context": "Doctor911",
          "tagline": "Videoconsultas asíncronas en la web",
          "description": "El paciente graba su consulta. El agente resume el caso. Un médico lo revisa y responde con un video y notas en el portal del paciente.",
          "stack": ["Next.js", "React", "Supabase"],
          "highlights": [
            "Grabación, revisión del caso y respuesta en un mismo flujo.",
            "El agente prepara un resumen para la revisión del médico.",
            "Avisos por WhatsApp y correo conectan las etapas."
          ]
        },
        {
          "id": "web",
          "name": "Agente web",
          "context": "Doctor911",
          "tagline": "Búsqueda de exámenes, recomendaciones y seguimiento de pedidos",
          "description": "Dos agentes resuelven búsquedas y soporte. Un servicio aparte convierte el perfil de salud en recomendaciones de exámenes con una explicación.",
          "stack": [
            "LangGraph",
            "FastAPI",
            "Gemini",
            "Supabase",
            "BM25",
            "Vertex AI Evaluation"
          ],
          "highlights": [
            "Búsqueda híbrida de catálogo: embeddings y BM25, combinados con reciprocal rank fusion (RRF).",
            "Un servicio recibe el formulario y recomienda packs según el perfil y el catálogo, con salida estructurada del LLM.",
            "Soporte autenticado consulta pedidos, pagos, órdenes PDF y revisiones de exámenes del propio usuario.",
            "Un harness registra herramientas utilizadas y evalúa alcance del servicio, seguridad y estilo de respuesta."
          ]
        }
      ],
      "viz": "agent-graph",
      "stack": [
        "LangGraph",
        "FastAPI",
        "Vertex AI",
        "Cloud Run",
        "Gemini Live",
        "MCP"
      ],
      "roles": [
        {
          "company": "Doctor911",
          "title": "AI Engineer freelance",
          "current": true,
          "period": "Nov 2026 – Presente",
          "bullets": []
        },
        {
          "company": "Doctor911",
          "title": "Chief Technology Officer (CTO)",
          "period": "Ene 2026 – Nov 2026",
          "bullets": [
            "Lideré un equipo de producto de dos ingenieros y un diseñador UX/UI.",
            "Creé un asistente de voz con Gemini Live que responde preguntas sobre productos y ofrece recomendaciones.",
            "Desarrollé un sistema que lee resultados de exámenes con Cloud Vision OCR y, si hay valores fuera de rango, orienta sobre qué especialista y consulta tomar.",
            "Desarrollé un asistente RAG interno con Vertex AI Search sobre Drive, Gmail, Jira y Asana, respetando los permisos de cada usuario.",
            "Incorporé Vector Search para consultar manuales, código y políticas seleccionadas, con un endpoint de búsqueda compartido entre agentes.",
            "Construí un agente interno para coordinar al equipo y automatizar tareas operativas recurrentes.",
            "Desarrollé un servidor MCP que conecta agentes con RAG y herramientas internas, incluida la gestión de tickets en Asana, y unifica GPT, Claude y Gemini en una sola interfaz.",
            "Antes de publicar cada cambio, usé casos de referencia para medir la recuperación de documentos (recall@k), la fidelidad de las respuestas y el tiempo de ejecución.",
            "Lideré la estrategia de IA de Doctor911, seleccionada para ChileMass Emprende 2026."
          ]
        },
        {
          "company": "Doctor911",
          "title": "Ingeniero de IA",
          "period": "Mar 2025 – Ene 2026",
          "bullets": [
            "Construí cuatro agentes de WhatsApp y dos agentes web con LangGraph y FastAPI; los agentes web ya suman más de 19.000 mensajes.",
            "Construí recomendadores de exámenes con RAG y XGBoost como herramientas compartidas entre agentes.",
            "Integré Meta Flows, catálogos y pagos con Transbank.",
            "Combiné agentes con reglas de negocio y revisión médica para las aprobaciones clínicas.",
            "Desplegué la plataforma en GCP Cloud Run con monitoreo de producción."
          ]
        }
      ]
    },
    {
      "company": "WiseConn Latam",
      "period": "Sep 2024 – Mar 2025",
      "impact": "Desplegué modelos de predicción de riego en AWS y consolidé datos entre departamentos.",
      "viz": "forecasting",
      "stack": [
        "Transformers",
        "LSTM",
        "CNN",
        "AWS SageMaker",
        "S3",
        "PyTorch"
      ],
      "roles": [
        {
          "company": "WiseConn Latam",
          "title": "Practicante de Ciencia de Datos",
          "period": "Sep 2024 – Mar 2025",
          "bullets": [
            "Desarrollé predicciones de riego con CNN y clasificadores para instalaciones solares.",
            "Desplegué modelos en SageMaker y S3 con validación y seguimiento de métricas.",
            "Lideré una iniciativa de gobierno de datos entre departamentos."
          ]
        }
      ]
    },
    {
      "company": "Unitti",
      "period": "Jul 2022 – Jul 2024",
      "impact": "Automaticé el procesamiento del 85 % de las facturas. El cierre mensual pasó de ocho días a tres.",
      "viz": "nl2sql",
      "stack": [
        "Python",
        "Flask",
        "PostgreSQL",
        "LLMs",
        "Azure",
        "GCP"
      ],
      "roles": [
        {
          "company": "Unitti",
          "title": "Ingeniero de IA Jr.",
          "period": "Jul 2022 – Jul 2024",
          "bullets": [
            "Automaticé la extracción y conciliación de unas 800 facturas PDF al mes.",
            "Reduje el procesamiento de diez minutos a menos de uno por documento.",
            "Desarrollé una aplicación de lenguaje natural a SQL y ajusté las consultas con comentarios de usuarios.",
            "Desarrollé APIs en Python sobre PostgreSQL con pruebas automatizadas."
          ]
        }
      ]
    }
  ],
  "projects": [
    {
      "name": "MiAutoCheck",
      "context": "Proyecto para cliente",
      "tagline": "API multimodal y multiagente de tasación de autos usados",
      "description": "Desarrollé una API que estima el valor de un auto usado a partir de fotos y precios de mercado y genera un informe en PDF.",
      "stack": [
        "LangGraph",
        "FastAPI",
        "GPT-5-mini",
        "Anthropic",
        "Tavily",
        "Railway"
      ],
      "highlights": [
        "Un agente visual inspecciona el vehículo a partir de fotos.",
        "Cinco agentes investigan precios, fiabilidad, llamados a revisión, costos y competencia.",
        "Un supervisor reúne los resultados en el informe."
      ]
    },
    {
      "name": "EPE",
      "context": "Proyecto para cliente",
      "tagline": "Plataforma de bienestar emocional laboral",
      "description": "Desarrollé funciones para una aplicación de bienestar laboral que sugiere ejercicios según el estado de ánimo, detecta señales de crisis y oculta datos personales.",
      "stack": [
        "FastAPI",
        "React Native",
        "React",
        "OpenAI",
        "Langfuse",
        "PostgreSQL"
      ],
      "highlights": [
        "Detección de crisis y ocultamiento de datos personales.",
        "Prompts versionados con asignación A/B por usuario.",
        "Evaluaciones con LLM-as-judge y monitoreo de cambios en Langfuse."
      ]
    }
  ],
  "practice": [
    {
      "id": "harness",
      "title": "Agentes y reglas de negocio",
      "project": "Doctor911",
      "definition": "Cuatro agentes de WhatsApp comparten herramientas para ventas, soporte y pedidos.",
      "evidence": [
        "Los pagos y las reservas siguen reglas de negocio.",
        "Las aprobaciones clínicas requieren revisión médica."
      ]
    },
    {
      "id": "prompts",
      "title": "Experimentos con prompts",
      "project": "EPE",
      "definition": "Cada usuario recibe una versión del prompt para comparar resultados A/B.",
      "evidence": [
        "El versionado identifica el prompt de cada respuesta.",
        "Langfuse registra las respuestas para evaluarlas."
      ]
    },
    {
      "id": "retrieval",
      "title": "Búsqueda con permisos",
      "project": "Doctor911",
      "definition": "Dos rutas de búsqueda alimentan el mismo servicio RAG.",
      "evidence": [
        "Vertex AI Search respeta los permisos de cada usuario.",
        "Vector Search consulta una colección de documentos seleccionados."
      ]
    },
    {
      "id": "evals",
      "title": "Evaluación de respuestas",
      "project": "EPE",
      "definition": "Evaluaciones con LLM-as-judge registran la calidad de las respuestas en Langfuse.",
      "evidence": [
        "Comparación de resultados entre versiones de prompts.",
        "Monitoreo de cambios en la calidad a lo largo del tiempo."
      ]
    }
  ],
  "education": [
    {
      "institution": "Universidad Adolfo Ibáñez",
      "degree": "Magíster en Ciencia de Datos",
      "progress": 1,
      "note": "Tesis defendida con Distinción Máxima: aumento de datos con LLMs."
    },
    {
      "institution": "Universidad Adolfo Ibáñez",
      "degree": "Ingeniería Civil Informática",
      "progress": 1
    },
    {
      "institution": "Universidad Adolfo Ibáñez",
      "degree": "Ingeniería Civil Industrial",
      "progress": 1
    }
  ],
  "thesis": {
    "paper": {
      "title": "Geometric Filtering of LLM-Generated Samples for Few-Shot Text Classification",
      "authors": ["Benjamín Schindler", "Gonzalo A. Ruz"],
      "date": "2026-08-14",
      "url": "https://arxiv.org/abs/2608.13866",
      "pdfUrl": "https://arxiv.org/pdf/2608.13866",
      "venue": "IEEE LACCI 2026",
      "summary": "Ampliamos la evaluación de mi tesis a 13 conjuntos de datos y más de 6.700 configuraciones. El filtrado geométrico mejoró el macro-F1 en 2,61 puntos porcentuales frente a SMOTE."
    },
    "title": "Aumento de datos con LLMs",
    "subtitle": "Filtrado geométrico para clasificación con pocos ejemplos",
    "advisor": "Gonzalo Ruz",
    "institution": "Magíster en Ciencia de Datos · UAI",
    "date": "abril de 2026",
    "abstract": "Evalué ejemplos sintéticos según su posición en el espacio de embeddings. La ponderación suave mejoró el macro-F1 en 2,25 puntos porcentuales frente a SMOTE en 3.675 configuraciones.",
    "results": [
      {
        "id": "soft-weighting",
        "method": "Ponderación suave",
        "delta": 2.25,
        "isOurs": true
      },
      {
        "id": "binary-filter",
        "method": "Filtro binario",
        "delta": 2.11,
        "isOurs": true
      },
      {
        "id": "smote",
        "method": "SMOTE (ref.)",
        "delta": 0,
        "isOurs": false
      },
      {
        "id": "eda",
        "method": "EDA",
        "delta": -0.22,
        "isOurs": false
      },
      {
        "id": "inverse-trans",
        "method": "Traducción inversa",
        "delta": -0.19,
        "isOurs": false
      }
    ],
    "stats": {
      "configs": 3675,
      "pValue": "< 0,0001",
      "cohenD": 0.74,
      "winRate": "83,8 %",
      "macroF1": {
        "ours": 73.49,
        "smote": 71.24
      }
    }
  },
  "skills": {
    "Lenguajes": [
      "Python",
      "TypeScript",
      "SQL"
    ],
    "ML & IA": [
      "PyTorch",
      "XGBoost",
      "LangGraph",
      "LangChain",
      "A2A",
      "MCP",
      "RAG"
    ],
    "Cloud": [
      "GCP (Vertex AI, Cloud Run)",
      "AWS (SageMaker, S3)",
      "Azure"
    ],
    "Web": [
      "FastAPI",
      "React",
      "Next.js",
      "Flask"
    ],
    "Datos": [
      "PostgreSQL",
      "NoSQL",
      "Vector DBs"
    ],
    "DevOps": [
      "Linux",
      "CI/CD",
      "Monitoreo",
      "Docker"
    ],
    "Evaluación": [
      "Langfuse",
      "LLM-as-judge",
      "A/B testing"
    ]
  },
  "languages": [
    {
      "name": "Español",
      "level": "Nativo"
    },
    {
      "name": "Inglés",
      "level": "Avanzado"
    },
    {
      "name": "Alemán",
      "level": "Básico"
    }
  ]
};

const DATA: Record<Lang, DataSet> = { en: dataEn, es: dataEs };

export function getData(lang: Lang): DataSet {
  return DATA[lang];
}

// Stable, language-agnostic profile fields (URLs, contact, identity)
export const profileStatic = {
  name: dataEn.profile.name,
  email: dataEn.profile.email,
  phone: dataEn.profile.phone,
  linkedin: dataEn.profile.linkedin,
  github: dataEn.profile.github,
} as const;
