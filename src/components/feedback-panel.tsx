import { Check, X, TrendingUp, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Feedback } from "@/lib/types";

export function FeedbackPanel({ feedback }: { feedback: Feedback }) {
  const tone =
    feedback.score >= 80 ? "success" : feedback.score >= 60 ? "warn" : "outline";

  return (
    <div className="mt-4 rounded-lg border bg-muted/30 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">AI Feedback</div>
        <Badge variant={tone as "success" | "warn" | "outline"}>Score: {feedback.score}/100</Badge>
      </div>

      <p className="text-sm text-muted-foreground">{feedback.summary}</p>

      {feedback.star && (
        <div className="grid gap-2 sm:grid-cols-2">
          {(["s", "t", "a", "r"] as const).map((k) => {
            const part = feedback.star![k];
            const label = { s: "Situation", t: "Task", a: "Action", r: "Result" }[k];
            return (
              <div key={k} className="rounded-md border bg-background p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
                  {part.present ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <X className="h-4 w-4 text-destructive" />
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{part.notes}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <TrendingUp className="h-4 w-4" /> Strengths
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
            {feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" /> Improvements
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
            {feedback.improvements.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
