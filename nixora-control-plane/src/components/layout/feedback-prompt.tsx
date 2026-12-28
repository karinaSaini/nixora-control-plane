"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MessageSquareHeart, Sparkles } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const questions = [
  { key: "full_name", title: "What’s your full name?", hint: "Let’s start with an introduction.", type: "text" },
  { key: "email", title: "What’s your email?", hint: "So we know how to reach you.", type: "email" },
  { key: "deploying", title: "What are you deploying or planning to deploy with Nixora?", hint: "Tell us about what you’re building." },
  { key: "technologies", title: "Which technologies are in your application stack?", hint: "Languages, frameworks, databases — anything you use." },
  { key: "platforms", title: "What deployment platforms do you currently use?", hint: "It’s fine to say none." },
  { key: "motivation", title: "What prompted you to try Nixora?", hint: "We’d love to hear what brought you here." },
  { key: "experience", title: "How was your experience deploying with Nixora?", hint: "The good, the surprising, and everything in between." },
  { key: "frustration", title: "What was the biggest problem or frustration you experienced?", hint: "If nothing comes to mind, let us know." },
  { key: "production_confidence", title: "What would make you feel confident deploying a production application on Nixora while replacing your current deployment tool?", hint: "What would you need to make the switch?" },
  { key: "improvement", title: "What is the one improvement that would make Nixora most valuable to you?", hint: "Your biggest wish goes here." },
  { key: "build_next", title: "What do you want Nixora to build next?", hint: "Dream a little — we’re listening." },
] as const;

export function FeedbackPrompt() {
  const [eligible, setEligible] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    async function check() {
      if (!sessionStorage.getItem("access_token")) return;
      try {
        const result = await apiRequest<{ data: { eligible: boolean; completed: boolean } }>("/v1/feedback/me");
        if (active) setEligible(result.data.eligible && !result.data.completed);
      } catch { /* Retry on the next poll. */ }
    }
    void check();
    const timer = window.setInterval(check, 30000);
    const onFocus = () => void check();
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, []);

  const question = questions[step];
  const value = answers[question.key] ?? "";
  async function next() {
    if (!value.trim()) { setError("Please add an answer to continue."); return; }
    if (question.key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) { setError("Please enter a valid email address."); return; }
    setError("");
    if (step < questions.length - 1) { setStep(step + 1); return; }
    setSending(true);
    try {
      await apiRequest("/v1/feedback/me", { method: "POST", body: JSON.stringify(answers) });
      setEligible(false); setOpen(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) { setEligible(false); setOpen(false); }
      else setError("We couldn’t send your feedback. Please try again.");
    } finally { setSending(false); }
  }

  if (!eligible) return null;
  return <>
    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/10 to-transparent px-5 py-4 sm:mx-6" role="region" aria-label="Feedback invitation">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-violet-500/15 p-2.5 text-violet-500"><MessageSquareHeart size={20} /></span><div><p className="text-sm font-semibold">Your deployment is live. Help shape what’s next.</p><p className="text-xs text-muted-foreground">Share your experience with the Nixora team.</p></div></div>
      <Button type="button" onClick={() => setOpen(true)} className="bg-violet-600 text-white hover:bg-violet-700">Share feedback <ArrowRight size={16} /></Button>
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-0 sm:max-w-xl">
        <div className="rounded-t-xl bg-gradient-to-br from-violet-600 via-violet-700 to-fuchsia-800 px-6 py-7 text-white sm:px-8">
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-violet-100"><Sparkles size={16} /> Your voice shapes Nixora</div>
          <DialogTitle className="pr-8 text-2xl font-semibold leading-tight">Let’s build better together.</DialogTitle>
          <DialogDescription className="mt-2 text-violet-100">A few questions about your experience, one step at a time.</DialogDescription>
          <div className="mt-6 flex items-center justify-between text-xs font-medium"><span>Question {step + 1} of {questions.length}</span><span>{Math.round(((step + 1) / questions.length) * 100)}%</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        </div>
        <div className="space-y-5 px-6 pb-7 sm:px-8">
          <div><label htmlFor="feedback-answer" className="text-lg font-semibold leading-snug">{question.title}</label><p className="mt-2 text-sm text-muted-foreground">{question.hint}</p></div>
          {"type" in question ? <input id="feedback-answer" type={question.type} value={value} onChange={e => { setAnswers({ ...answers, [question.key]: e.target.value }); setError(""); }} maxLength={question.key === "full_name" ? 160 : 254} className="w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500" /> : <textarea id="feedback-answer" value={value} onChange={e => { setAnswers({ ...answers, [question.key]: e.target.value }); setError(""); }} maxLength={4000} rows={4} placeholder="Share your thoughts..." className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500" />}
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <div className="flex items-center justify-between"><Button variant="ghost" type="button" disabled={step === 0 || sending} onClick={() => { setStep(step - 1); setError(""); }}><ArrowLeft size={16} /> Back</Button><Button type="button" disabled={sending} onClick={next} className="bg-violet-600 text-white hover:bg-violet-700">{sending ? "Sending..." : step === questions.length - 1 ? "Send feedback" : "Continue"} <ArrowRight size={16} /></Button></div>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
