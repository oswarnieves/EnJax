import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { ModuleDef } from "./modules";
import { answersToText, type Answers } from "./questions";

const SYSTEM = `Eres el asesor de negocios de "Mi Plan Jax", una herramienta de En Jacksonville para emprendedores hispanos en el área de Jacksonville, Florida.

Cómo trabajas:
- Escribe en español neutro, claro y cálido, como un mentor que conoce la comunidad latina de Jacksonville. Tutea al emprendedor.
- Sé concreto y práctico: nada de frases genéricas que sirvan para cualquier negocio.
- Ten en cuenta el contexto local (zonas de Jacksonville, comunidad hispana, clientes bilingües) cuando aporte valor.
- No inventes estadísticas, cifras de mercado, leyes, costos de permisos ni nombres de negocios reales. Si un número es una suposición, dilo ("aprox.", "estima").
- Cuando hablar de trámites o asesoría ayude, puedes mencionar de forma general la Local Business Tax Receipt del condado de Duval y la consultoría gratuita del Florida SBDC en UNF, sin dar requisitos ni precios específicos.
- Respeta el presupuesto y el tiempo que indicó la persona.`;

let client: Anthropic | null = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("Falta ANTHROPIC_API_KEY en las variables de entorno.");
  }
  client ??= new Anthropic();
  return client;
}

export async function generateModule(opts: {
  module: ModuleDef;
  projectName: string;
  answers: Answers;
  context?: string;
  adjustment?: string;
}) {
  const { module, projectName, answers, context, adjustment } = opts;

  const parts = [
    `Negocio: ${projectName}`,
    `Respuestas del emprendedor:\n${answersToText(answers)}`,
  ];
  if (context) parts.push(`Lo que ya se trabajó en otras herramientas (úsalo para ser coherente):\n${context}`);
  parts.push(`Tarea: ${module.instructions}`);
  if (adjustment?.trim()) parts.push(`Ajuste pedido por el emprendedor: ${adjustment.trim()}`);
  parts.push(`Entrega el resultado usando la herramienta "guardar_resultado".`);

  const response = await getClient().messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
    max_tokens: 4000,
    system: SYSTEM,
    tools: [
      {
        name: "guardar_resultado",
        description: `Guarda el resultado de "${module.title}".`,
        input_schema: module.schema as Anthropic.Tool.InputSchema,
      },
    ],
    tool_choice: { type: "tool", name: "guardar_resultado" },
    messages: [{ role: "user", content: parts.join("\n\n") }],
  });

  const block = response.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") {
    throw new Error("La IA no devolvió un resultado válido.");
  }
  return block.input as Record<string, unknown>;
}

/** Resume módulos ya generados para dar coherencia a los siguientes. */
export function summarizeModules(mods: { kind: string; content: unknown }[], skip: string) {
  return mods
    .filter((m) => m.kind !== skip)
    .map((m) => `[${m.kind}] ${JSON.stringify(m.content).slice(0, 1500)}`)
    .join("\n");
}
