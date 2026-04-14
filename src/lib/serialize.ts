import type { Feedback, QuestionRecord } from "@/lib/types";

type DbQuestion = {
  id: string;
  sessionId: string;
  prompt: string;
  choices: string | null;
  userAnswer: string | null;
  selectedIdx: number | null;
  feedback: string | null;
  createdAt: Date | string;
};

export function decodeQuestion(q: DbQuestion): QuestionRecord {
  return {
    id: q.id,
    sessionId: q.sessionId,
    prompt: q.prompt,
    choices: q.choices ? (JSON.parse(q.choices) as string[]) : null,
    userAnswer: q.userAnswer,
    selectedIdx: q.selectedIdx,
    feedback: q.feedback ? (JSON.parse(q.feedback) as Feedback) : null,
    createdAt: typeof q.createdAt === "string" ? q.createdAt : q.createdAt.toISOString(),
  };
}
