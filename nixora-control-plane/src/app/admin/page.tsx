"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, RefreshCw, Search, ShieldAlert, UserPlus, Users } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type AdminUser = { id: string; name: string | null; email: string; status: string; created_at: string; organizations: { id: string; name: string; slug: string; role: string }[] };
type Summary = { total_users: number; signups: { count: number; days: number }; active_users: { count: number; days: number }; active_users_by_hour: number[]; timezone: string; as_of: string; users: AdminUser[] };
type Me = { data: { user: { is_platform_admin?: boolean } } };

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [signupDays, setSignupDays] = useState(30);
  const [activeDays, setActiveDays] = useState(30);
  const [query, setQuery] = useState("");
  const [orgFilter, setOrgFilter] = useState<"all" | "with" | "without">("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function authorize() {
      const userId = sessionStorage.getItem("user_id");
      if (!sessionStorage.getItem("access_token") || !userId) { router.replace("/sign-in?returnTo=%2Fadmin"); return; }
      try {
        const me = await apiRequest<Me>(`/v1/auth/me?user_id=${encodeURIComponent(userId)}`);
        if (!me.data.user.is_platform_admin) { setAuthorized(false); return; }
        setAuthorized(true);
      } catch { setAuthorized(false); }
    }
    void authorize();
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await apiRequest<{ data: Summary }>(`/v1/admin/analytics/summary?signup_days=${signupDays}&active_days=${activeDays}`);
      setSummary(response.data);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to load analytics."); }
    finally { setLoading(false); }
  }, [signupDays, activeDays]);

  useEffect(() => { if (authorized) void load(); }, [authorized, load]);

  const users = useMemo(() => (summary?.users ?? []).filter(user => {
    const hasOrganization = user.organizations.length > 0;
    if (orgFilter === "with" && !hasOrganization) return false;
    if (orgFilter === "without" && hasOrganization) return false;
    return `${user.name ?? ""} ${user.email} ${user.organizations.map(org => org.name).join(" ")}`.toLowerCase().includes(query.toLowerCase());
  }), [summary, query, orgFilter]);
  if (authorized === null) return <main className="min-h-dvh bg-[#09090b] p-8 text-zinc-300">Verifying platform admin access…</main>;
  if (!authorized) return <main className="min-h-dvh bg-[#09090b] p-8 text-white"><div className="mx-auto mt-24 max-w-md rounded-2xl border border-white/10 bg-white/[.04] p-8 text-center"><ShieldAlert className="mx-auto mb-4 text-violet-300"/><h1 className="text-xl font-semibold">Platform admin access required</h1><p className="mt-2 text-sm text-zinc-400">This account is not authorized to view the admin dashboard.</p><button className="mt-6 text-sm text-violet-300" onClick={() => router.replace("/")}>Return to Nixora</button></div></main>;

  const cards = summary ? [
    { label: "All platform users", value: summary.total_users, icon: Users, tint: "#c4b5fd" },
    { label: "Users with an organization", value: summary.users.filter(user => user.organizations.length > 0).length, icon: Users, tint: "#a78bfa" },
    { label: "Users without an organization", value: summary.users.filter(user => user.organizations.length === 0).length, icon: UserPlus, tint: "#f0abfc" },
    { label: `Signups in last ${signupDays} days`, value: summary.signups.count, icon: UserPlus, tint: "#67e8f9" },
    { label: `Active users in last ${activeDays} days`, value: summary.active_users.count, icon: Activity, tint: "#86efac" },
  ] : [];
  const peak = Math.max(1, ...cards.map(card => card.value));
  return <main className="min-h-dvh bg-[#09090b] text-white"><header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 lg:px-10"><div><p className="text-xs font-semibold uppercase tracking-[.22em] text-violet-300">Nixora · Platform admin</p><h1 className="mt-1 text-xl font-semibold">Analytics dashboard</h1></div><button onClick={() => void load()} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5"><RefreshCw size={15}/> Refresh</button></header><section className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-10"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl font-semibold">Platform activity</h2><p className="mt-1 text-sm text-zinc-400">Counts cover every user on the platform. Both windows use Pacific time, {summary?.timezone ?? "America/Los_Angeles"}.</p></div><div className="flex flex-wrap gap-3"><label className="text-xs text-zinc-400">Signup window<select value={signupDays} onChange={e => setSignupDays(Number(e.target.value))} className="mt-1 block rounded-lg border border-white/10 bg-[#17171b] px-3 py-2 text-sm text-white">{[7,14,30,60,90,180,365].map(d=><option key={d} value={d}>{d} days</option>)}</select></label><label className="text-xs text-zinc-400">Active window<select value={activeDays} onChange={e => setActiveDays(Number(e.target.value))} className="mt-1 block rounded-lg border border-white/10 bg-[#17171b] px-3 py-2 text-sm text-white">{[7,14,30,60,90,180,365].map(d=><option key={d} value={d}>{d} days</option>)}</select></label></div></div>
  {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">{error}</div>}{loading && !summary && <p className="text-sm text-zinc-400">Loading analytics…</p>}{summary && <><div className="grid gap-4 md:grid-cols-3">{cards.map(({label,value,icon:Icon,tint})=><article key={label} className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><div className="flex items-center justify-between text-sm text-zinc-400">{label}<Icon size={18} color={tint}/></div><p className="mt-5 text-4xl font-semibold">{value.toLocaleString()}</p></article>)}</div><article className="rounded-2xl border border-white/10 bg-white/[.035] p-6"><h3 className="font-medium">User counts</h3><div className="mt-5 h-72 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={cards} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 12 }}><CartesianGrid stroke="#ffffff14" horizontal={false}/><XAxis type="number" allowDecimals={false} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis type="category" dataKey="label" width={165} tick={{ fill: "#d4d4d8", fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip cursor={false} contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 10 }} labelStyle={{ color: "#a78bfa" }} itemStyle={{ color: "#a78bfa" }} formatter={(value) => [value, "Users"]}/><Bar dataKey="value" radius={[0,4,4,0]} activeBar={false}>{cards.map(card=><Cell key={card.label} fill={card.tint}/>)}</Bar></BarChart></ResponsiveContainer></div><p className="mt-5 text-xs text-zinc-500">Updated {new Date(summary.as_of).toLocaleString("en-US", { timeZone: summary.timezone })} ({summary.timezone})</p></article><HourlyActivityChart values={summary.active_users_by_hour} days={activeDays} /><article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.035]"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5"><div><h3 className="font-medium">All users</h3><p className="mt-1 text-xs text-zinc-500">Showing {users.length.toLocaleString()} of {summary.users.length.toLocaleString()} users. The Organizations column lists each membership and role.</p></div><div className="flex w-full flex-wrap items-center gap-3 sm:w-auto"><select aria-label="Filter by organization" value={orgFilter} onChange={e => setOrgFilter(e.target.value as "all" | "with" | "without")} className="rounded-lg border border-white/10 bg-[#111114] px-3 py-2 text-sm text-white outline-none focus:border-violet-400"><option value="all">All users</option><option value="with">With an organization</option><option value="without">Without an organization</option></select><label className="relative w-full sm:w-auto"><Search className="absolute left-3 top-2.5 text-zinc-500" size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search users or organizations" className="w-full rounded-lg border border-white/10 bg-[#111114] py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-400 sm:w-72"/></label></div></div><div className="max-h-[560px] overflow-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="sticky top-0 z-10 bg-[#141417] text-xs uppercase tracking-wide text-zinc-500"><tr><th className="px-5 py-3">User</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Organizations</th><th className="px-5 py-3">Email status</th><th className="px-5 py-3">Joined, Pacific time</th></tr></thead><tbody className="divide-y divide-white/[.07]">{users.map(user=><tr key={user.id} className="hover:bg-white/[.025]"><td className="px-5 py-3 font-medium">{user.name || "—"}</td><td className="px-5 py-3 text-zinc-300">{user.email}</td><td className="px-5 py-3 text-zinc-300">{user.organizations.length ? user.organizations.map(org=>`${org.name} (${org.role})`).join(", ") : <span className="text-zinc-500">No organization</span>}</td><td className="px-5 py-3"><span className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{user.status}</span></td><td className="px-5 py-3 text-zinc-400">{new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: summary.timezone }).format(new Date(user.created_at))}</td></tr>)}{users.length===0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-zinc-500">No matching users.</td></tr>}</tbody></table></div></article></>}</section></main>;
}

function HourlyActivityChart({ values, days }: { values: number[]; days: number }) {
  const data = values.map((users, hour) => ({ hour: `${hour.toString().padStart(2, "0")}:00`, users }));
  return <article className="rounded-2xl border border-white/10 bg-white/[.035] p-6"><h3 className="font-medium">Active users by hour</h3><p className="mt-1 text-xs text-zinc-500">Distinct active users in the last {days} days, grouped by hour in Pacific time.</p><div className="mt-5 h-64 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}><CartesianGrid stroke="#ffffff14" vertical={false}/><XAxis dataKey="hour" interval={2} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip cursor={false} contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 10, color: "white" }} labelStyle={{ color: "#c4b5fd" }} formatter={(value) => [value, "Active users"]}/><Bar dataKey="users" name="Active users" fill="#a78bfa" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div><p className="mt-2 text-right text-[10px] text-zinc-500">America/Los_Angeles (PST/PDT)</p></article>;
}
