"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MessageSquareHeart } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const questions = [
  { key: "full_name", title: "What is your full name?", hint: "Enter your first and last name.", type: "text" },
  { key: "email", title: "What is your email address?", hint: "Enter the email address you want to share with us.", type: "email" },
  { key: "deploying", title: "What are you deploying or planning to deploy with Nixora?", hint: "Describe your application or project." },
  { key: "technologies", title: "Which technologies are in your application stack?", hint: "For example, languages, frameworks, and databases." },
  { key: "platforms", title: "What deployment platforms do you currently use?", hint: "Enter the platforms you use, or say none." },
  { key: "motivation", title: "What prompted you to try Nixora?", hint: "Tell us what led you to try it." },
  { key: "experience", title: "How was your experience deploying with Nixora?", hint: "Tell us what worked and what did not." },
  { key: "frustration", title: "What was the biggest problem or frustration you experienced?", hint: "If you did not have one, say none." },
  { key: "production_confidence", title: "What would make you feel confident deploying a production application on Nixora while replacing your current deployment tool?", hint: "What would you need to make the switch?" },
  { key: "improvement", title: "What is the one improvement that would make Nixora most valuable to you?", hint: "Tell us which improvement matters most to you." },
  { key: "build_next", title: "What do you want Nixora to build next?", hint: "Tell us what you would like us to add." },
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
      else setError("We could not send your feedback. Please try again.");
    } finally { setSending(false); }
  }

  if (!eligible) return null;
  return <>
    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/10 to-transparent px-5 py-4 sm:mx-6" role="region" aria-label="Feedback invitation">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-violet-500/15 p-2.5 text-violet-500"><MessageSquareHeart size={20} /></span><div><p className="text-sm font-semibold">Tell us about your deployment.</p><p className="text-xs text-muted-foreground">Share your experience with the Nixora team.</p></div></div>
      <Button type="button" onClick={() => setOpen(true)} className="bg-violet-600 text-white hover:bg-violet-700">Share feedback <ArrowRight size={16} /></Button>
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-0 sm:max-w-xl">
        <div className="rounded-t-xl px-6 py-7 text-white sm:px-8" style={{ backgroundImage: "radial-gradient(110% 135% at 0% 0%, rgba(196, 181, 253, 0.72) 0%, rgba(167, 139, 250, 0.34) 42%, transparent 76%), linear-gradient(120deg, #6d28d9 0%, #5b21b6 52%, #3b0764 100%)" }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#241044]/55 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-white shadow-sm"><Image src="/nixora-icon.svg" alt="" aria-hidden="true" width={20} height={20} className="rounded-full" /> Nixora feedback</div>
          <DialogTitle className="pr-8 text-2xl font-semibold leading-tight">Tell us about your experience.</DialogTitle>
          <DialogDescription className="mt-2 text-white/75">Answer 11 questions about your deployment and what you need next.</DialogDescription>
          <div className="mt-6 flex items-center justify-between text-xs font-medium"><span>Question {step + 1} of {questions.length}</span><span>{Math.round(((step + 1) / questions.length) * 100)}%</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        </div>
        <div className="space-y-5 px-6 pb-7 sm:px-8">
          <div><label htmlFor="feedback-answer" className="text-lg font-semibold leading-snug">{question.title}</label><p className="mt-2 text-sm text-muted-foreground">{question.hint}</p></div>
          {"type" in question ? <input id="feedback-answer" type={question.type} value={value} onChange={e => { setAnswers({ ...answers, [question.key]: e.target.value }); setError(""); }} maxLength={question.key === "full_name" ? 160 : 254} className="w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500" /> : <textarea id="feedback-answer" value={value} onChange={e => { setAnswers({ ...answers, [question.key]: e.target.value }); setError(""); }} maxLength={4000} rows={4} placeholder="Enter your answer" className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500" />}
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <div className="flex items-center justify-between"><Button variant="ghost" type="button" disabled={step === 0 || sending} onClick={() => { setStep(step - 1); setError(""); }}><ArrowLeft size={16} /> Back</Button><Button type="button" disabled={sending} onClick={next} className="bg-violet-600 text-white hover:bg-violet-700">{sending ? "Sending..." : step === questions.length - 1 ? "Send feedback" : "Continue"} <ArrowRight size={16} /></Button></div>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
