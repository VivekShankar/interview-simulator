"use client";

import { useState } from "react";
import { Loader2, ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CATEGORY_LABEL, DIFFICULTY_LABEL, type Category, type Difficulty } from "@/lib/prompts";
import type { Feedback, QuestionRecord, SessionRecord } from "@/lib/types";
import { FeedbackPanel } from "@/components/feedback-panel";

type Phase = "setup" | "session";

export function InterviewClient() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [category, setCategory] = useState<Category>("behavioral");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [jdUrl, setJdUrl] = useState("");
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<SessionRecord | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  async function fetchJdFromUrl() {
    if (!jdUrl) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/jd-fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: jdUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Fetch failed");
      setJdText(data.text);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  async function generateQuestions() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          difficulty,
          count: 5,
          jdText: jdText || undefined,
          jdUrl: jdUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      setSession(data.session);
      setActiveIdx(0);
      setPhase("session");
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setSession(null);
    setActiveIdx(0);
    setPhase("setup");
  }

  function updateQuestion(q: QuestionRecord) {
    if (!session) return;
    setSession({
      ...session,
      questions: session.questions.map((x) => (x.id === q.id ? q : x)),
    });
  }

  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>New interview session</CardTitle>
            <CardDescription>
              Choose a category and difficulty. Optionally paste a job description for role-specific questions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
                      <SelectItem key={c} value={c}>{CATEGORY_LABEL[c]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
                      <SelectItem key={d} value={d}>{DIFFICULTY_LABEL[d]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Job description (optional)</Label>
              <Tabs defaultValue="url">
                <TabsList>
                  <TabsTrigger value="url">From URL</TabsTrigger>
                  <TabsTrigger value="text">Paste text</TabsTrigger>
                </TabsList>
                <TabsContent value="url" className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="https://..."
                      value={jdUrl}
                      onChange={(e) => setJdUrl(e.target.value)}
                    />
                    <Button type="button" variant="outline" onClick={fetchJdFromUrl} disabled={!jdUrl || loading}>
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Fetch"}
                    </Button>
                  </div>
                  {jdText && (
                    <p className="text-xs text-muted-foreground">
                      Extracted {jdText.length} characters from the URL.
                    </p>
                  )}
                </TabsContent>
                <TabsContent value="text">
                  <Textarea
                    placeholder="Paste the job description here…"
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    className="min-h-[160px]"
                  />
                </TabsContent>
              </Tabs>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button onClick={generateQuestions} disabled={loading} size="lg" className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate questions"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session) return null;
  const question = session.questions[activeIdx];
  const total = session.questions.length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{CATEGORY_LABEL[session.category as Category]}</Badge>
          <Badge variant="outline">{DIFFICULTY_LABEL[session.difficulty as Difficulty]}</Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RefreshCw className="h-4 w-4" /> New session
        </Button>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Question {activeIdx + 1} of {total}</span>
        <div className="flex gap-1">
          {session.questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setActiveIdx(i)}
              className={`h-1.5 w-8 rounded-full transition-colors ${
                i === activeIdx ? "bg-primary" : q.feedback ? "bg-emerald-500/50" : "bg-muted"
              }`}
              aria-label={`Go to question ${i + 1}`}
            />
          ))}
        </div>
      </div>

      <QuestionCard
        key={question.id}
        question={question}
        category={session.category as Category}
        onFeedback={updateQuestion}
      />

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => setActiveIdx((i) => Math.max(0, i - 1))} disabled={activeIdx === 0}>
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        <Button onClick={() => setActiveIdx((i) => Math.min(total - 1, i + 1))} disabled={activeIdx === total - 1}>
          Next <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function QuestionCard({
  question,
  category,
  onFeedback,
}: {
  question: QuestionRecord;
  category: Category;
  onFeedback: (q: QuestionRecord) => void;
}) {
  const choices = (question.choices as string[] | null) ?? null;
  const [text, setText] = useState(question.userAnswer ?? "");
  const [selected, setSelected] = useState<number | null>(question.selectedIdx ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedback = question.feedback as Feedback | null;

  async function submit(mode: "text" | "mcq") {
    setSubmitting(true);
    setError(null);
    try {
      const body =
        mode === "text"
          ? { questionId: question.id, mode, answer: text }
          : { questionId: question.id, mode, selectedIdx: selected };
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Feedback failed");
      onFeedback(data.question);
    } catch (e) {
      setError(String(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg leading-snug">{question.prompt}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue={choices ? "mcq" : "text"}>
          <TabsList>
            <TabsTrigger value="text">Write answer</TabsTrigger>
            <TabsTrigger value="mcq" disabled={!choices}>Multiple choice</TabsTrigger>
          </TabsList>
          <TabsContent value="text" className="space-y-3">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                category === "behavioral"
                  ? "Answer using STAR: Situation, Task, Action, Result…"
                  : "Write your response…"
              }
              className="min-h-[180px]"
            />
            <Button onClick={() => submit("text")} disabled={!text.trim() || submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit answer"}
            </Button>
          </TabsContent>
          {choices && (
            <TabsContent value="mcq" className="space-y-3">
              <RadioGroup
                value={selected?.toString() ?? ""}
                onValueChange={(v) => setSelected(Number(v))}
              >
                {choices.map((c, i) => (
                  <label
                    key={i}
                    className="flex items-start gap-3 rounded-md border p-3 cursor-pointer hover:bg-accent"
                  >
                    <RadioGroupItem value={i.toString()} className="mt-1" />
                    <span className="text-sm">{c}</span>
                  </label>
                ))}
              </RadioGroup>
              <Button onClick={() => submit("mcq")} disabled={selected === null || submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit choice"}
              </Button>
            </TabsContent>
          )}
        </Tabs>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {feedback && <FeedbackPanel feedback={feedback} />}
      </CardContent>
    </Card>
  );
}
