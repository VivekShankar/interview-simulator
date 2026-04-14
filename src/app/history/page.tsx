import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABEL, DIFFICULTY_LABEL, type Category, type Difficulty } from "@/lib/prompts";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  type SessionWithQuestions = Prisma.SessionGetPayload<{ include: { questions: true } }>;
  let sessions: SessionWithQuestions[] = [];
  let dbError: string | null = null;
  try {
    sessions = await prisma.session.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { questions: true },
    });
  } catch (e) {
    dbError = String(e);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Past sessions</h1>
        <p className="text-sm text-muted-foreground">Review prior questions, answers, and feedback.</p>
      </div>

      {dbError && (
        <Card>
          <CardContent className="pt-6 text-sm text-destructive">
            Could not load sessions. Make sure Postgres is configured. ({dbError})
          </CardContent>
        </Card>
      )}

      {!dbError && sessions.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            No sessions yet. <Link href="/interview" className="underline">Start one →</Link>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {sessions.map((s) => {
          const answered = s.questions.filter((q) => q.feedback).length;
          return (
            <Link key={s.id} href={`/history/${s.id}`}>
              <Card className="hover:border-primary/40 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base">
                      {CATEGORY_LABEL[s.category as Category]} · {DIFFICULTY_LABEL[s.difficulty as Difficulty]}
                    </CardTitle>
                    <CardDescription>
                      {new Date(s.createdAt).toLocaleString()} · {answered}/{s.questions.length} answered
                    </CardDescription>
                  </div>
                  {s.jdUrl || s.jdText ? <Badge variant="secondary">Tailored to JD</Badge> : null}
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
