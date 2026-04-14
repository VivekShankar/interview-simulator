import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAnthropic, MODEL, buildSystemBlocks, extractJson } from "@/lib/anthropic";
import { getProfile } from "@/lib/profile";
import { RUBRIC, feedbackUserMsg, type Category } from "@/lib/prompts";
import { decodeQuestion } from "@/lib/serialize";
import { errorResponse } from "@/lib/api-error";

export const runtime = "nodejs";
export const maxDuration = 60;

const BodySchema = z.discriminatedUnion("mode", [
  z.object({ questionId: z.string(), mode: z.literal("text"), answer: z.string().min(1) }),
  z.object({ questionId: z.string(), mode: z.literal("mcq"), selectedIdx: z.number().int().min(0).max(3) }),
]);

const StarPart = z.object({ present: z.boolean(), notes: z.string() });
const FeedbackSchema = z.object({
  score: z.number().int().min(0).max(100),
  summary: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  star: z
    .object({ s: StarPart, t: StarPart, a: StarPart, r: StarPart })
    .optional(),
});

export async function POST(req: Request) {
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "Invalid request", details: String(e) }, { status: 400 });
  }

  const question = await prisma.question.findUnique({
    where: { id: body.questionId },
    include: { session: true },
  });
  if (!question) return NextResponse.json({ error: "Question not found" }, { status: 404 });

  const category = question.session.category as Category;
  const choices = question.choices ? (JSON.parse(question.choices) as string[]) : null;

  const userMsg = feedbackUserMsg({
    category,
    question: question.prompt,
    choices,
    mode: body.mode,
    answer: body.mode === "text" ? body.answer : undefined,
    selectedIdx: body.mode === "mcq" ? body.selectedIdx : undefined,
  });

  const anthropic = getAnthropic();
  const system = buildSystemBlocks(getProfile(), RUBRIC);

  try {
    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1536,
      system,
      messages: [{ role: "user", content: userMsg }],
    });

    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
    const feedback = FeedbackSchema.parse(extractJson(text));

    const updated = await prisma.question.update({
      where: { id: question.id },
      data: {
        userAnswer: body.mode === "text" ? body.answer : null,
        selectedIdx: body.mode === "mcq" ? body.selectedIdx : null,
        feedback: JSON.stringify(feedback),
      },
    });

    return NextResponse.json({ question: decodeQuestion(updated), feedback });
  } catch (err) {
    console.error("feedback error", err);
    return errorResponse("Failed to generate feedback", err);
  }
}
