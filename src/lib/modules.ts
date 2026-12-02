/** Las herramientas de Mi Plan Jax. Cada una produce un JSON con forma fija que la IA llena. */

const str = { type: "string" } as const;
const list = (description: string, min = 3, max = 6) =>
  ({ type: "array", items: str, minItems: min, maxItems: max, description }) as const;

export type ModuleKind = "lean_canvas" | "dafo" | "cliente_ideal" | "plan_90_dias" | "pitch";

export type ModuleDef = {
  kind: ModuleKind;
  title: string;
  emoji: string;
  description: string;
  instructions: string;
  schema: Record<string, unknown>;
};

export const MODULES: ModuleDef[] = [
  {
    kind: "lean_canvas",
    title: "Modelo de negocio",
    emoji: "🧩",
    description: "Tu negocio en una página: problema, clientes, propuesta de valor, canales e ingresos (Lean Canvas).",
    instructions:
      "Crea un Lean Canvas. Sé concreto y específico para este negocio; nada genérico. Cada punto en una frase corta.",
    schema: {
      type: "object",
      properties: {
        problema: list("Los problemas principales que resuelve"),
        segmentos: list("Segmentos de clientes concretos"),
        propuesta_valor: { type: "string", description: "Propuesta de valor única en una o dos frases" },
        solucion: list("Cómo resuelve cada problema"),
        canales: list("Canales para llegar a los clientes en Jacksonville"),
        ingresos: list("Fuentes de ingreso y cómo cobra", 2, 5),
        costos: list("Costos principales", 3, 7),
        metricas: list("Números clave a medir cada mes", 3, 5),
        ventaja: { type: "string", description: "Ventaja difícil de copiar" },
      },
      required: ["problema", "segmentos", "propuesta_valor", "solucion", "canales", "ingresos", "costos", "metricas", "ventaja"],
    },
  },
  {
    kind: "dafo",
    title: "Análisis FODA",
    emoji: "🧭",
    description: "Fortalezas, oportunidades, debilidades y amenazas, con estrategias para actuar.",
    instructions:
      "Haz un análisis FODA (DAFO) realista. Las oportunidades y amenazas deben considerar el mercado de Jacksonville y la comunidad hispana local. Termina con estrategias que combinen los cuadrantes.",
    schema: {
      type: "object",
      properties: {
        fortalezas: list("Fortalezas internas"),
        oportunidades: list("Oportunidades externas"),
        debilidades: list("Debilidades internas"),
        amenazas: list("Amenazas externas"),
        estrategias: list("Estrategias accionables que usan fortalezas y oportunidades o reducen riesgos", 3, 5),
      },
      required: ["fortalezas", "oportunidades", "debilidades", "amenazas", "estrategias"],
    },
  },
  {
    kind: "cliente_ideal",
    title: "Cliente ideal",
    emoji: "🎯",
    description: "Quién es tu mejor cliente, qué le duele, qué desea y dónde encontrarlo en Jacksonville.",
    instructions:
      "Describe un cliente ideal (buyer persona) con un nombre ficticio. Sé específico: rutina, preocupaciones, dónde busca información y cómo decide comprar.",
    schema: {
      type: "object",
      properties: {
        nombre: { type: "string", description: "Nombre ficticio y una etiqueta, ej. 'María, la mamá organizada'" },
        perfil: { type: "string", description: "Párrafo corto que describe a la persona" },
        datos: {
          type: "array",
          minItems: 3,
          maxItems: 6,
          items: {
            type: "object",
            properties: { etiqueta: str, valor: str },
            required: ["etiqueta", "valor"],
          },
          description: "Datos rápidos: edad, zona, idioma, ocupación, ingreso aproximado, etc.",
        },
        dolores: list("Problemas y frustraciones"),
        deseos: list("Lo que quiere lograr"),
        donde_encontrarlo: list("Lugares, grupos, medios y eventos donde encontrarlo en Jacksonville"),
        objeciones: list("Razones por las que dudaría en comprar", 2, 5),
        mensaje: { type: "string", description: "Mensaje de marketing en una frase que conecta con esta persona" },
      },
      required: ["nombre", "perfil", "datos", "dolores", "deseos", "donde_encontrarlo", "objeciones", "mensaje"],
    },
  },
  {
    kind: "plan_90_dias",
    title: "Plan de 90 días",
    emoji: "🗓️",
    description: "Qué hacer mes a mes durante los próximos 3 meses, con tareas concretas y metas medibles.",
    instructions:
      "Crea un plan de acción de 90 días dividido en 3 meses. Las tareas deben ser concretas, posibles con el tiempo y el presupuesto indicados, y en orden. Si el negocio es solo una idea, el primer mes debe enfocarse en validar con clientes reales antes de gastar.",
    schema: {
      type: "object",
      properties: {
        enfoque: { type: "string", description: "El enfoque general de estos 90 días en una frase" },
        meses: {
          type: "array",
          minItems: 3,
          maxItems: 3,
          items: {
            type: "object",
            properties: {
              titulo: { type: "string", description: "Ej. 'Mes 1: Validar'" },
              objetivo: str,
              tareas: { type: "array", items: str, minItems: 4, maxItems: 7 },
              meta: { type: "string", description: "Resultado medible al terminar el mes" },
            },
            required: ["titulo", "objetivo", "tareas", "meta"],
          },
        },
        riesgos: list("Qué podría salir mal y cómo prevenirlo", 2, 4),
      },
      required: ["enfoque", "meses", "riesgos"],
    },
  },
  {
    kind: "pitch",
    title: "Tu pitch",
    emoji: "🎤",
    description: "Cómo presentar tu negocio en una frase, en 30 segundos y en 2 minutos, más preguntas difíciles.",
    instructions:
      "Escribe el pitch del negocio en primera persona, con tono cálido y seguro, listo para decirlo en voz alta en un evento de networking, ante un banco o en los Premios Emprendedores.",
    schema: {
      type: "object",
      properties: {
        una_frase: { type: "string", description: "El negocio en una sola frase memorable" },
        pitch_30s: { type: "string", description: "Pitch de elevador de unos 30 segundos (70–90 palabras)" },
        pitch_2min: { type: "string", description: "Pitch de unos 2 minutos (250–300 palabras), en párrafos" },
        preguntas: {
          type: "array",
          minItems: 3,
          maxItems: 5,
          items: {
            type: "object",
            properties: { pregunta: str, respuesta: str },
            required: ["pregunta", "respuesta"],
          },
          description: "Preguntas difíciles que podrían hacerle y cómo responder",
        },
      },
      required: ["una_frase", "pitch_30s", "pitch_2min", "preguntas"],
    },
  },
];

export function getModule(kind: string) {
  return MODULES.find((m) => m.kind === kind);
}
