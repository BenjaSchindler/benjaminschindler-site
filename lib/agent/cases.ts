import type { Lang } from "../cvData";
import type { PageTarget } from "./targets";

export const CASE_IDS = ["agents", "retrieval", "evaluation", "transfer"] as const;
export type CaseId = (typeof CASE_IDS)[number];
export function isCaseId(value: unknown): value is CaseId {
  return CASE_IDS.some((id) => id === value);
}

// Public engineering decisions only. The diagrams illustrate concepts, never private deployments.
export function cases(lang: Lang) {
  const es = lang === "es";
  return {
    agents: {
      source: "experience-itau",
      title: es ? "¿Cuándo usar A2A o MCP?" : "When to use A2A or MCP?",
      answer: es
        ? "En Itaú, Benjamín usa A2A para que los agentes se comuniquen entre sí y MCP para conectarlos a herramientas. Los gateways gestionan las conexiones bajo controles de seguridad estrictos."
        : "At Itaú, Benjamín uses A2A for communication between agents and MCP for access to tools. Gateways manage connections under strict security controls.",
      question: es
        ? "¿Cómo adapta el contexto al entorno de desarrollo?"
        : "How does he tailor context to the development environment?",
    },
    retrieval: {
      source: "experience-doctor911",
      title: es ? "¿Cómo respeta los permisos el RAG?" : "How does RAG respect permissions?",
      answer: es
        ? "En Doctor911, una consulta a Drive o Jira solo puede recuperar documentos accesibles para quien pregunta. Benjamín usó Vertex AI Search para esa ruta y Vector Search para manuales, código y políticas seleccionados."
        : "At Doctor911, Drive or Jira searches can only retrieve documents the caller can access. Benjamín used Vertex AI Search for that path and Vector Search for curated manuals, code and policies.",
      question: es ? "¿Qué medía antes de cada lanzamiento?" : "What did he measure before each release?",
    },
    evaluation: {
      source: "project-epe",
      title: es ? "¿Cómo compara dos prompts?" : "How does he compare two prompts?",
      answer: es
        ? "En EPE, cada usuario recibe una versión del prompt. Benjamín registra las respuestas en Langfuse y usa un modelo como evaluador para comparar versiones y detectar cambios de calidad con el tiempo."
        : "At EPE, each user gets a prompt version. Benjamín logs responses in Langfuse and uses an LLM judge to compare versions and track changes in quality over time.",
      question: es
        ? "¿Qué medidas de privacidad implementó en EPE?"
        : "What privacy measures did he implement at EPE?",
    },
    transfer: {
      source: "transfer-paper",
      title: es ? "¿Puede un modelo leer lo que aprendió otro?" : "Can one model read what another learned?",
      answer: es
        ? "En su preprint, Benjamín transfirió señales internas entre modelos. Sin entrenamiento adicional, el receptor recuperó entre el 16 y el 25 % de los datos ficticios, frente a un máximo del 10 % en los controles. Debía acertar entre 32 opciones."
        : "In his preprint, Benjamín transferred internal signals between models. Without extra training, the recipient recalled 16–25% of the fictional facts, versus at most 10% in controls. It had to rank the right answer first among 32 options.",
      question: es ? "¿Qué limitaciones tiene ese resultado?" : "What are the limitations of that result?",
    },
  } satisfies Record<CaseId, { source: PageTarget; title: string; answer: string; question: string }>;
}
