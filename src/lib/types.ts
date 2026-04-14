export type StarPart = { present: boolean; notes: string };

export type Feedback = {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  star?: { s: StarPart; t: StarPart; a: StarPart; r: StarPart };
};

export type QuestionRecord = {
  id: string;
  sessionId: string;
  prompt: string;
  choices: string[] | null;
  userAnswer: string | null;
  selectedIdx: number | null;
  feedback: Feedback | null;
  createdAt: string;
};

export type SessionRecord = {
  id: string;
  createdAt: string;
  category: string;
  difficulty: string;
  jdText: string | null;
  jdUrl: string | null;
  questions: QuestionRecord[];
};
