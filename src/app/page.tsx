import Link from "next/link";
import { ArrowRight, Target, MessageSquare, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-16">
      <section className="text-center space-y-6 py-10">
        <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Personalized with your CLAUDE.md profile
        </div>
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
          Practice interviews that actually <span className="bg-gradient-to-r from-indigo-500 to-emerald-500 bg-clip-text text-transparent">prepare you</span>.
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          Behavioral (STAR), open-ended case, and situational-judgment questions — tailored to your role, job description,
          and experience level. Get detailed AI feedback after every answer.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/interview">
              Start a session <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/history">View past sessions</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <Feature
          icon={<Target className="h-5 w-5" />}
          title="Tailored to the role"
          body="Paste a JD link or text and get role-specific questions — or skip it and lean on your CLAUDE.md profile."
        />
        <Feature
          icon={<MessageSquare className="h-5 w-5" />}
          title="Two ways to answer"
          body="Free-form for realistic practice, or multiple-choice when you want quick reps."
        />
        <Feature
          icon={<LineChart className="h-5 w-5" />}
          title="STAR-aware feedback"
          body="Every behavioral answer is scored against Situation, Task, Action, Result — with strengths and gaps."
        />
      </section>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <Card>
      <CardContent className="pt-6 space-y-2">
        <div className="flex items-center gap-2 text-primary">{icon}<CardTitle className="text-base">{title}</CardTitle></div>
        <CardDescription>{body}</CardDescription>
      </CardContent>
    </Card>
  );
}
