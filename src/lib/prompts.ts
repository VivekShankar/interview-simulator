export type Category = "behavioral" | "case" | "situational";
export type Difficulty = "easy" | "medium" | "hard";

export const CATEGORY_LABEL: Record<Category, string> = {
  behavioral: "Behavioral (STAR)",
  case: "Open-ended Case",
  situational: "Situational Judgment",
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const RUBRIC = `
Frameworks you must use when relevant:

STAR (for behavioral questions):
- Situation: context & background
- Task: the responsibility or challenge
- Action: specific steps the candidate took
- Result: measurable outcome + learning

Case questions: evaluate structure, hypothesis-driven thinking, MECE breakdown, quantitative reasoning, communication clarity.

Situational judgment: evaluate stakeholder awareness, trade-off reasoning, ethical considerations, prioritization.

Always be specific, constructive, and tied to the candidate's profile.
`.trim();

export function questionGenUserMsg(args: {
  category: Category;
  difficulty: Difficulty;
  count: number;
  jdText?: string;
}): string {
  const jd = args.jdText
    ? `\n\nTailor every question to this job description:\n<job_description>\n${args.jdText.slice(0, 8000)}\n</job_description>`
    : "\n\n(No job description provided — tailor to the candidate's profile.)";

  return `Generate ${args.count} ${args.difficulty} ${args.category} interview questions.${jd}

Requirements:
- Each question should feel realistic and varied.
- For ${args.category === "situational" ? "EVERY" : "AT LEAST HALF of the"} questions, also provide a "choices" array with exactly 4 plausible multiple-choice options (strings). For the other questions set "choices" to null.
- Do NOT reveal which choice is best.
- Return STRICT JSON matching this schema and nothing else:

{
  "questions": [
    { "prompt": "string", "choices": ["string","string","string","string"] | null }
  ]
}`;
}

export function feedbackUserMsg(args: {
  category: Category;
  question: string;
  choices: string[] | null;
  mode: "text" | "mcq";
  answer?: string;
  selectedIdx?: number;
}): string {
  const answerBlock =
    args.mode === "text"
      ? `The candidate's free-form answer:\n<answer>\n${args.answer ?? ""}\n</answer>`
      : `The candidate selected option ${args.selectedIdx! + 1}: "${
          args.choices?.[args.selectedIdx!] ?? ""
        }"\nAll options were:\n${(args.choices ?? []).map((c, i) => `${i + 1}. ${c}`).join("\n")}`;

  const starBlock =
    args.category === "behavioral"
      ? `\n- Include a "star" object with keys s, t, a, r. Each has: { "present": boolean, "notes": "string (what was covered or missing)" }.`
      : "";

  return `Question (${args.category}):
<question>${args.question}</question>

${answerBlock}

Evaluate the response. Return STRICT JSON only, with this shape:

{
  "score": 0-100 integer,
  "summary": "one-sentence overall assessment",
  "strengths": ["...", "..."],
  "improvements": ["...", "..."]${args.category === "behavioral" ? `,
  "star": { "s": {"present": bool, "notes": "..."}, "t": {...}, "a": {...}, "r": {...} }` : ""}
}
${starBlock}

Be specific, reference the candidate's profile when relevant, and keep each bullet under 30 words.`;
}
