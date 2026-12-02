/** Preguntas guiadas para describir el negocio. Las respuestas se guardan en projects.answers. */

export type Question = {
  id: string;
  label: string;
  help?: string;
  type: "text" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  placeholder?: string;
};

export type Step = { title: string; intro: string; questions: Question[] };

export const ZONAS = [
  "Northside",
  "Westside",
  "Southside",
  "Arlington",
  "Downtown / San Marco / Riverside",
  "Mandarin",
  "Las playas (Beaches)",
  "Orange Park / Clay",
  "St. Johns",
  "Todo Jacksonville",
  "En línea (sin zona fija)",
];

export const STEPS: Step[] = [
  {
    title: "Tu idea",
    intro: "Cuéntanos de qué se trata. No tiene que estar perfecto: escribe como si se lo explicaras a un amigo.",
    questions: [
      {
        id: "nombre",
        label: "Nombre del negocio o de la idea",
        type: "text",
        required: true,
        placeholder: "Ej.: Sabor Boricua Catering",
      },
      {
        id: "etapa",
        label: "¿En qué etapa estás?",
        type: "select",
        required: true,
        options: [
          "Es solo una idea",
          "Estoy empezando (menos de 1 año)",
          "Ya opero y quiero crecer",
        ],
      },
      {
        id: "descripcion",
        label: "¿Qué vendes o qué problema resuelves?",
        type: "textarea",
        required: true,
        placeholder: "Ej.: Catering de comida puertorriqueña para fiestas y eventos de empresas.",
      },
    ],
  },
  {
    title: "Tus clientes",
    intro: "Mientras más claro tengas a quién le vendes, mejor será tu plan.",
    questions: [
      {
        id: "cliente",
        label: "¿Quién te compra o te compraría?",
        type: "textarea",
        required: true,
        placeholder: "Ej.: Familias latinas que celebran cumpleaños y quinceañeros; oficinas en Southside.",
      },
      { id: "zona", label: "¿En qué parte del área de Jacksonville?", type: "select", required: true, options: ZONAS },
      {
        id: "idioma",
        label: "¿En qué idioma atiendes a tus clientes?",
        type: "select",
        required: true,
        options: ["Español", "Inglés", "Ambos"],
      },
      {
        id: "modalidad",
        label: "¿Cómo vendes?",
        type: "select",
        required: true,
        options: ["Local físico", "Voy a donde el cliente", "En línea", "Mixto"],
      },
    ],
  },
  {
    title: "Números y recursos",
    intro: "Valores aproximados están bien. Sirven para que el plan sea realista.",
    questions: [
      {
        id: "precio",
        label: "¿Cuánto cobras o piensas cobrar?",
        type: "text",
        placeholder: "Ej.: $15 por persona, mínimo 30 personas",
      },
      {
        id: "presupuesto",
        label: "¿Con cuánto dinero cuentas para arrancar o invertir?",
        type: "select",
        required: true,
        options: ["Menos de $1,000", "$1,000 – $5,000", "$5,000 – $20,000", "Más de $20,000"],
      },
      {
        id: "tiempo",
        label: "¿Cuánto tiempo le dedicas?",
        type: "select",
        required: true,
        options: ["Medio tiempo / fines de semana", "Tiempo completo"],
      },
      {
        id: "diferenciador",
        label: "¿Qué te hace diferente de la competencia?",
        type: "textarea",
        placeholder: "Ej.: Recetas de mi abuela, entrego el mismo día, atiendo en español.",
      },
      {
        id: "meta",
        label: "¿Cuál es tu meta principal en los próximos 12 meses?",
        type: "textarea",
        placeholder: "Ej.: Tener 4 eventos al mes y dejar mi trabajo de medio tiempo.",
      },
    ],
  },
];

export const ALL_QUESTIONS = STEPS.flatMap((s) => s.questions);

export type Answers = Record<string, string>;

/** Convierte las respuestas en texto para la IA. */
export function answersToText(answers: Answers) {
  return ALL_QUESTIONS.filter((q) => answers[q.id]?.trim())
    .map((q) => `- ${q.label}: ${answers[q.id].trim()}`)
    .join("\n");
}
