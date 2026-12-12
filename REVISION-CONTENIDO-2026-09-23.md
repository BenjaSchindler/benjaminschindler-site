# Revisión de la página y los CV — 23 de septiembre de 2026

La página publicada está desactualizada respecto de los CV locales de septiembre. La experiencia tiene ejemplos concretos, pero varias descripciones pierden claridad por acumulación de jerga, traducciones literales y afirmaciones generales. Esta es una revisión editorial y de consistencia: no verifica de manera independiente las métricas ni los antecedentes laborales.

Se revisó https://benjaminschindler.vercel.app en inglés y español, incluidas las vistas concisa y técnica, y se compararon sus descargas con los archivos locales. Ambos PDF publicados son idénticos, byte por byte, a `public/cv.pdf` y `public/cv-es.pdf`. No se modificaron la página ni los CV.

## Actualización y consistencia

| Prioridad | Hallazgo | Cambio propuesto |
| --- | --- | --- |
| Alta | La web sigue descargando los PDF locales de julio; los CV generales de septiembre incluyen voz con Gemini Live, OCR con Cloud Vision, ChileMass Emprende y automatización de facturas en Unitti. | Unificar primero la versión principal y luego actualizar ambas descargas. La fecha de modificación por sí sola no determina cuál es la versión definitiva. |
| Alta | La experiencia publicada tampoco incluye esos antecedentes. La variante GenAI añade detalles de RAG en Vertex AI Search/Vector Search y un servidor MCP. | Incorporar los antecedentes vigentes confirmados, priorizando responsabilidades y resultados. |
| Alta | “Diapositivas de defensa” apunta al CV: `components/ThesisSection.tsx:103` utiliza `t.resumeHref`. | Enlazar la presentación real o retirar ese enlace hasta disponer de ella. |
| Media | La formación inglesa dice “Computer Engineering” en la página y “Software Engineering” en el CV. | Usar una traducción consistente con la denominación oficial del título. |
| Media | La cabecera técnica muestra `v2026.06`. | Retirar la etiqueta si no representa una fecha de actualización mantenida. |
| Media | El campo GitHub de `lib/cvData.ts` apunta a la portada de GitHub; el CV contiene `github.com/BenjaSchindler`. | Corregir el dato compartido. No se observó un enlace GitHub en la cabecera pública, por lo que es un problema del contenido fuente. |
| Media | La versión reciente del CV general elimina la tesis y la Distinción Máxima que sí aparecen en el PDF publicado. | Recuperar una línea breve si sigue siendo relevante para las postulaciones. |
| Media | El listado de habilidades omite herramientas descritas en los propios proyectos, como FastAPI y Langfuse. | Ordenar el listado según el trabajo actual y unificarlo con el CV. |

La página muestra fechas coherentes entre los cargos de Doctor911: ingeniero desde marzo de 2025 y CTO desde enero de 2026. MiAutoCheck, EPE y el magíster terminado ya están presentes. No hace falta reescribir esos antecedentes desde cero.

## Redacción que conviene cambiar

No es posible deducir la autoría de un texto por su estilo. Sí se puede señalar qué expresiones suenan poco naturales o dificultan entender el trabajo.

| Texto actual | Problema | Alternativa |
| --- | --- | --- |
| “redacción de PII” | Traducción incorrecta de *redaction*. | “ocultamiento de datos personales” |
| “trabajo de cliente seleccionado” | Traducción literal. | “Proyectos para clientes” |
| “brechas honestas incluidas” | Giro publicitario poco natural. | “Te muestro qué requisitos coinciden y cuáles no aparecen en mi experiencia.” |
| “la capacidad vive en la capa más simple que la sostiene con fiabilidad” | Abstracción que oculta una decisión concreta. | “Implementé la recomendación de exámenes como una herramienta compartida por los agentes.” |
| “patrones híbridos determinístico-agénticos” | Demasiada terminología antes de explicar el trabajo. | “Combiné agentes de IA con reglas de negocio para gestionar pagos, reservas y aprobaciones médicas.” |
| “resultados consistentemente precisos” | Afirmación general sin criterio de evaluación. | “Ajusté las consultas SQL a partir de los errores y comentarios de los usuarios.” |
| “adopción sostenida” | No explica qué se midió ni durante cuánto tiempo. | Añadir una medida verificable de uso o retirar la expresión. |

La sección “Práctica de Ingeniería de IA” es donde más se nota un tono de manifiesto: definiciones generales, frases simétricas y mucha terminología. Los ejemplos de Doctor911 y EPE aportan más que las definiciones. Conviene comenzar cada apartado con una decisión concreta y explicar brevemente por qué se tomó.

En inglés, el PDF publicado mezcla “Owns systems end-to-end” con “I designed and shipped”. El CV general reciente ya corrige parte de esa inconsistencia. Mantendría primera persona en la presentación y verbos de acción en los puntos de experiencia.

## Propuesta de presentación

**Español, para la página:**

> Soy ingeniero de IA y CTO en Doctor911, donde lidero un equipo de producto de tres personas. Desarrollo asistentes para WhatsApp y la web, sistemas de búsqueda con RAG y herramientas que automatizan tareas del negocio. Participo en el diseño, la implementación y el seguimiento de estos sistemas en producción.

**Inglés:**

> I'm an AI engineer and CTO at Doctor911, where I lead a three-person product team. I build assistants for WhatsApp and the web, RAG search systems, and tools that automate business tasks. My work covers design, implementation, and monitoring in production.

**MiAutoCheck, descripción más accesible:**

> Desarrollé una API que genera informes de tasación de autos usados a partir de fotografías e información de mercado. Un agente analiza el estado del vehículo y otros cinco investigan precios, fiabilidad y costos de propiedad. Un supervisor reúne los resultados en un informe PDF.

**EPE:**

> Desarrollé funciones de IA para una plataforma de bienestar laboral: clasificación de emociones, análisis de pensamientos y ejercicios personalizados. Incorporé detección de crisis, ocultamiento de datos personales y evaluaciones de las respuestas.

Estas propuestas utilizan antecedentes ya presentes en los archivos; no incorporan métricas nuevas.

## Observaciones sobre los CV

Los CV de una página se pueden leer, pero concentran demasiada información en bloques largos. La variante GenAI es especialmente densa; las líneas bajo algunos títulos quedan demasiado cerca del texto siguiente. Reducir el inventario de herramientas del perfil permitiría dar más espacio a la experiencia sin reducir la letra.

“AI Engineering Lead & AI Engineer” resulta redundante. Para una versión orientada a liderazgo, “AI Engineering Lead” basta. Para una postulación técnica, “AI Engineer” o “Generative AI Engineer” puede definir mejor el enfoque, manteniendo el cargo real de CTO en la experiencia.

En `Benjamin_Resume_2026.pdf`, el encabezado solo dice “BENJAMIN” y Santiago: faltan apellido y datos de contacto. El resumen ocupa cinco puntos extensos y repite logros desarrollados después. La segunda página comienza con “AI Engineer” sin repetir Doctor911. Conviene corregir estos detalles si se utiliza esa versión para postular.

Antes de trasladar cifras entre versiones, conviene precisar:

- **Tráfico 10×:** período, métrica y alcance de la contribución. “Contribuí” es más cuidadoso que atribuir todo el crecimiento a los productos de IA.
- **Facturas:** las ~800 mensuales, el 85% sin intervención y la reducción de tiempos aparecen en los CV recientes, pero no se verificaron contra registros del proyecto.
- **MiAutoCheck:** el 90% de aprobación y el costo por informe solo aparecen en la versión extensa revisada. Hace falta tamaño de muestra y condiciones si se incorporan a la web.
- **GPT-5-mini y caché de Anthropic:** aclarar qué modelo usa cada etapa. La redacción del CV general mezcla ambos nombres en una misma frase y deja ambigua la arquitectura.
- **“4+ años” en la variante GenAI:** distinguir experiencia total en ingeniería/ML de experiencia específica con LLM y GenAI; la frase actual puede interpretarse como cuatro años en todas esas especialidades.

## Orden sugerido de corrección

1. Definir un conjunto común de antecedentes vigentes para la página y ambos idiomas del CV.
2. Corregir el enlace de la tesis, las traducciones y la denominación del título.
3. Reescribir la presentación y la experiencia con frases concretas; conservar la terminología técnica donde aporte información.
4. Actualizar los PDF publicados después de revisar contenido y maquetación.

## Documentos consultados

El CV inglés publicado se contrastó con su copia local :codex-file-citation{path="/home/benja/Desktop/CV/public/cv.pdf" purpose="source"}.

El CV español publicado se contrastó con su copia local :codex-file-citation{path="/home/benja/Desktop/CV/public/cv-es.pdf" purpose="source"}.

Se revisó el CV general reciente en inglés :codex-file-citation{path="/home/benja/Desktop/CV/CV-LATEX/English/CV_Benjamin_Schindler_E.pdf" purpose="source"} y en español :codex-file-citation{path="/home/benja/Desktop/CV/CV-LATEX/Espanol/CV_Benjamin_Schindler_S.pdf" purpose="source"}.

Se contrastó la variante orientada a GenAI :codex-file-citation{path="/home/benja/Desktop/CV/CV-LATEX/English/CV_Benjamin_Schindler_GenAI_E.pdf" purpose="source"}.

También se revisó la versión extensa :codex-file-citation{path="/home/benja/Desktop/CV/Benjamin_Resume_2026.pdf" purpose="source"}.
