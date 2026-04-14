import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeedbackPanel } from "@/components/feedback-panel";
import { CATEGORY_LABEL, DIFFICULTY_LABEL, type Category, type Difficulty } from "@/lib/prompts";
import type { Feedback } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await prisma.session.findUnique({
    where: { id },
    include: { questions: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/history" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to history
      </Link>

      <div className="flex items-center gap-2">
        <Badge variant="secondary">{CATEGORY_LABEL[session.category as Category]}</Badge>
        <Badge variant="outline">{DIFFICULTY_LABEL[session.difficulty as Difficulty]}</Badge>
        <span className="text-sm text-muted-foreground">
          {new Date(session.createdAt).toLocaleString()}
        </span>
      </div>

      <div className="space-y-4">
        {session.questions.map((q, i) => {
          const choices = q.choices ? (JSON.parse(q.choices) as string[]) : null;
          const fb = q.feedback ? (JSON.parse(q.feedback) as Feedback) : null;
          return (
            <Card key={q.id}>
              <CardHeader>
                <CardTitle className="text-base leading-snug">
                  Q{i + 1}. {q.prompt}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {q.userAnswer && (
                  <div className="rounded-md border bg-muted/30 p-3 text-sm whitespace-pre-wrap">
                    {q.userAnswer}
                  </div>
                )}
                {q.selectedIdx !== null && choices && (
                  <div className="rounded-md border bg-muted/30 p-3 text-sm">
                    Selected: <strong>{choices[q.selectedIdx]}</strong>
                  </div>
                )}
                {fb ? (
                  <FeedbackPanel feedback={fb} />
                ) : (
                  <p className="text-sm text-muted-foreground">No answer submitted.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
