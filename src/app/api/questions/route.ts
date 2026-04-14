import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAnthropic, MODEL, buildSystemBlocks, extractJson } from "@/lib/anthropic";
import { getProfile } from "@/lib/profile";
import { RUBRIC, questionGenUserMsg } from "@/lib/prompts";
import { decodeQuestion } from "@/lib/serialize";
import { errorResponse } from "@/lib/api-error";

export const runtime = "nodejs";
export const maxDuration = 60;

const BodySchema = z.object({
  category: z.enum(["behavioral", "case", "situational"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  count: z.number().int().min(1).max(10).default(5),
  jdText: z.string().optional(),
  jdUrl: z.string().url().optional(),
});

const OutputSchema = z.object({
  questions: z
    .array(
      z.object({
        prompt: z.string().min(1),
        choices: z.array(z.string()).length(4).nullable(),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "Invalid request", details: String(e) }, { status: 400 });
  }

  const anthropic = getAnthropic();
  const system = buildSystemBlocks(getProfile(), RUBRIC);
  const userMsg = questionGenUserMsg(body);

  try {
    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system,
      messages: [{ role: "user", content: userMsg }],
    });

    const text = msg.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("\n");

    const parsed = OutputSchema.parse(extractJson(text));

    const session = await prisma.session.create({
      data: {
        category: body.category,
        difficulty: body.difficulty,
        jdText: body.jdText ?? null,
        jdUrl: body.jdUrl ?? null,
        questions: {
          create: parsed.questions.map((q) => ({
            prompt: q.prompt,
            choices: q.choices ? JSON.stringify(q.choices) : null,
          })),
        },
      },
      include: { questions: true },
    });

    return NextResponse.json({
      session: {
        ...session,
        questions: session.questions.map(decodeQuestion),
      },
    });
  } catch (err) {
    console.error("questions error", err);
    return errorResponse("Failed to generate questions", err);
  }
}
