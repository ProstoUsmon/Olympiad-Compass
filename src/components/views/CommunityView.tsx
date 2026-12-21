"use client";
import { celebrate } from "@/lib/celebrate";
import { useEffect, useMemo, useRef, useState } from "react";
import { Flag, Lightbulb, MessageCircle, ShieldCheck, ThumbsUp, Trash2, UserPlus, UsersRound } from "lucide-react";
import clsx from "clsx";
import { getBackend } from "@/community/backend";
import { LIMITS, POST_KINDS, type Backend, type Everyone, type MemberCard, type Post, type PostKind, type Reply } from "@/community/types";
import { countryName } from "@/data/countries";
import { checkAnswer, weeklyProblems, type Problem } from "@/data/problems";
import { SUBJECTS, getSubject } from "@/data/subjects";
import { pick } from "@/i18n/core";
import { useT } from "@/i18n/store";
import { ago } from "@/i18n/format";
import { store } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { newId, useAppState, useReady, useToday } from "@/lib/useAppState";
import type { SubjectId } from "@/lib/types";
import { SubjectIcon } from "../SubjectIcon";
import { Avatar, Button, Empty, Field, Notice, PageHead, Segmented, Tabs, Tag } from "../ui";

type Tab = "feed" | "weekly" | "members" | "rules";
const NAME_KEY = "olympiad-compass:community-name";
const AGREED_KEY = "olympiad-compass:community-agreed";

/** Phone numbers, emails, handles and social links. Children should not post them. */
const CONTACTS = /([\w.+-]+@[\w-]+\.[\w.]+)|(\+?\d[\d\s()-]{7,}\d)|(t\.me\/|wa\.me\/|instagram\.com|tiktok\.com|vk\.com|facebook\.com)|(^|\s)@[a-z0-9_]{4,}/i;

function useCommunity() {
  const [backend, setBackend] = useState<Backend | null>(null);
  const [all, setAll] = useState<Everyone | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "slow" | "error">("loading");
  useEffect(() => {
    let stop: (() => void) | undefined;
    let live = true;
    const timer = setTimeout(() => live && setStatus((s) => (s === "loading" ? "slow" : s)), 10_000);
    getBackend()
      .then((b) => {
        if (!live) return;
        setBackend(b);
        stop = b.watch(
          (data) => {
            clearTimeout(timer);
            setAll(data);
            setStatus("ready");
          },
          () => {
            clearTimeout(timer);
            setStatus("error");
          },
        );
      })
      .catch(() => setStatus("error"));
    return () => {
      live = false;
      clearTimeout(timer);
      stop?.();
    };
  }, []);
  return { backend, all, status };
}

interface FeedPost extends Post { author: string; mine: boolean; helpful: number; helpedByMe: boolean; members: number; joinedByMe: boolean; replies: (Reply & { author: string; mine: boolean })[] }

function feedFrom(all: Everyone, me: string): FeedPost[] {
  const people = Object.entries(all);
  const replies = people.flatMap(([author, d]) => d.replies.map((r) => ({ ...r, author, mine: author === me })));
  return people
    .flatMap(([author, d]) => d.posts.map((p) => ({ ...p, author })))
    .map((p) => ({
      ...p,
      mine: p.author === me,
      helpful: people.filter(([, d]) => d.helpful.includes(p.id)).length,
      helpedByMe: all[me]?.helpful.includes(p.id) ?? false,
      members: people.filter(([id, d]) => d.joined.includes(p.id) || id === p.author).length,
      joinedByMe: p.author === me || (all[me]?.joined.includes(p.id) ?? false),
      replies: replies.filter((r) => r.postId === p.id).sort((a, b) => a.createdAt - b.createdAt),
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function CommunityView() {
  const { t } = useT();
  const c = t.community;
  const [tab, setTab] = useState<Tab>("feed");
  const [draft, setDraft] = useState<{ kind: PostKind; subject: SubjectId | null; title: string } | null>(null);
  const { backend, all, status } = useCommunity();

  const discuss = (p: Problem, title: string) => {
    setDraft({ kind: "question", subject: p.subject, title });
    setTab("feed");
  };

  return (
    <div className="shell">
      <PageHead title={c.title}>
        <p>{c.intro}</p>
      </PageHead>
      {backend && (
        <div className="mb-6 flex flex-wrap items-start gap-3">
          <p className={clsx("flex max-w-[70ch] items-start gap-2 rounded-lg px-3 py-2 text-[0.9375rem]", backend.shared ? "bg-water-soft text-water" : "bg-land-soft text-land-ink")}>
            <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
            {backend.shared ? (backend.canWrite ? c.sharedNote : c.readOnly) : c.localNote}
          </p>
        </div>
      )}
      <Tabs<Tab> label={c.title} value={tab} onChange={setTab} tabs={(["feed", "weekly", "members", "rules"] as const).map((id) => ({ id, label: c.tabs[id] }))} />
      <div key={tab} className="enter pt-8">
        {tab === "weekly" && <Weekly onDiscuss={discuss} />}
        {tab === "rules" && <Rules />}
        {tab !== "weekly" && tab !== "rules" && (
          status === "error" ? <Notice tone="stop" title={c.failed}>{c.slow}</Notice>
          : !backend || !all ? <p role="status" className="text-soft">{status === "slow" ? c.slow : c.loading}</p>
          : tab === "feed" ? <Feed backend={backend} all={all} draft={draft} onDraftUsed={() => setDraft(null)} />
          : <Members backend={backend} all={all} />
        )}
      </div>
    </div>
  );
}

function Feed({ backend, all, draft, onDraftUsed }: { backend: Backend; all: Everyone; draft: { kind: PostKind; subject: SubjectId | null; title: string } | null; onDraftUsed: () => void }) {
  const { t, lang } = useT();
  const c = t.community;
  const [kind, setKind] = useState<PostKind | "all">("all");
  const [subject, setSubject] = useState<SubjectId | "">("");
  const [sort, setSort] = useState<"newest" | "helpful">("newest");
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    if (draft) setWriting(true);
  }, [draft]);
  const posts = useMemo(() => feedFrom(all, backend.me), [all, backend.me]);
  const shown = posts
    .filter((p) => (kind === "all" || p.kind === kind) && (!subject || p.subject === subject))
    .sort((a, b) => (sort === "helpful" ? b.helpful - a.helpful || b.createdAt - a.createdAt : b.createdAt - a.createdAt));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="scroll-x flex gap-1.5 pb-1">
            {(["all", ...POST_KINDS] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={clsx("min-h-9 shrink-0 rounded-full border px-3 text-sm", kind === k ? "border-ink bg-ink text-paper" : "border-line hover:border-line-strong")}>
                {k === "all" ? c.all : c.kinds[k]}
              </button>
            ))}
          </div>
          <select aria-label={c.subject} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | "")} className="field w-auto min-h-9 py-1 text-sm">
            <option value="">{c.anySubject}</option>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{pick(s.name, lang)}</option>)}
          </select>
          <Segmented label={t.explore.sort} value={sort} onChange={setSort} size="sm" className="ml-auto" options={[{ value: "newest", label: c.newest }, { value: "helpful", label: c.helpfulSort }]} />
        </div>
        {shown.length === 0 ? (
          <Empty title={c.empty}><p>{c.emptyBody}</p></Empty>
        ) : (
          <ul className="space-y-4">
            {shown.map((p, i) => <PostCard key={p.id} post={p} backend={backend} index={i} />)}
          </ul>
        )}
      </div>
      <aside className="max-lg:order-first lg:col-start-2 lg:row-start-1">
        {backend.canWrite && (
          <>
            <Button tone="primary" className="w-full lg:hidden" aria-expanded={writing} onClick={() => setWriting(!writing)}>{writing ? t.common.close : c.write}</Button>
            <div className={clsx("lg:sticky lg:top-6", !writing && "max-lg:hidden", writing && "max-lg:mt-4")}>
              <Composer backend={backend} draft={draft} onDraftUsed={onDraftUsed} />
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function useDisplayName(): [string, (v: string) => void] {
  const { profile, about } = useAppState();
  const [name, setName] = useState("");
  useEffect(() => {
    let saved = "";
    try {
      saved = localStorage.getItem(NAME_KEY) ?? "";
    } catch {
      /* none */
    }
    setName(saved || about.username || profile?.name.split(/\s+/)[0] || "");
  }, [profile, about.username]);
  return [name, (v: string) => {
    setName(v);
    try {
      localStorage.setItem(NAME_KEY, v);
    } catch {
      /* not kept */
    }
  }];
}

function Composer({ backend, draft, onDraftUsed }: { backend: Backend; draft: { kind: PostKind; subject: SubjectId | null; title: string } | null; onDraftUsed: () => void }) {
  const { t, lang } = useT();
  const c = t.community;
  const { about, profile } = useAppState();
  const [name, setName] = useDisplayName();
  const [kind, setKind] = useState<PostKind>("question");
  const [subject, setSubject] = useState<SubjectId | "">(profile?.primarySubject ?? "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setAgreed(localStorage.getItem(AGREED_KEY) === "1");
    } catch {
      /* ask again */
    }
  }, []);
  useEffect(() => {
    if (!draft) return;
    setKind(draft.kind);
    setSubject(draft.subject ?? "");
    setTitle(draft.title);
    onDraftUsed();
    titleRef.current?.focus();
  }, [draft, onDraftUsed]);

  const submit = async () => {
    const text = `${title} ${body} ${url}`;
    if (!name.trim()) return setError(c.displayHint);
    if (!title.trim()) return setError(c.needTitle);
    if (body.trim().length < 3) return setError(c.needBody);
    if (url && !url.startsWith("https://")) return setError(c.badLink);
    if (CONTACTS.test(text.replace(url, "")) || CONTACTS.test(name)) return setError(c.noContacts);
    if (!agreed) return setError(c.agree);
    setError("");
    setBusy(true);
    try {
      await backend.change((mine) => ({
        ...mine,
        posts: [{ id: newId(), kind, subject: subject || null, title: title.trim(), body: body.trim(), url: url.trim() || null, lang, name: name.trim(), color: about.color, createdAt: Date.now() }, ...mine.posts].slice(0, LIMITS.posts),
      }));
      setTitle("");
      setBody("");
      setUrl("");
      toast(t.toast.saved);
    } catch {
      toast(t.toast.failed, "stop");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="rounded-xl border border-line bg-wash p-5" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <h2 className="font-sans text-lg font-semibold">{c.write}</h2>
      <div className="mt-4 space-y-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{c.kind}</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {POST_KINDS.map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} title={c.kindHints[k]} className={clsx("min-h-10 rounded-lg border px-2 text-sm", kind === k ? "border-course bg-course-soft font-semibold text-course" : "border-line-strong bg-paper hover:border-ink")}>
                {c.kinds[k]}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-soft">{c.kindHints[kind]}</p>
        </fieldset>
        <Field label={c.subject}>{(a) => (
          <select {...a} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | "")} className="field">
            <option value="">{c.noSubject}</option>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{pick(s.name, lang)}</option>)}
          </select>
        )}</Field>
        <Field label={c.postTitle}>{(a) => <input {...a} ref={titleRef} value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} className="field" />}</Field>
        <Field label={c.body}>{(a) => <textarea {...a} value={body} maxLength={LIMITS.body} rows={5} onChange={(e) => setBody(e.target.value)} className="field resize-y" />}</Field>
        <Field label={`${c.link} (${t.common.optional})`} hint={c.linkHint}>{(a) => <input {...a} type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="field" />}</Field>
        <Field label={c.displayName} hint={c.displayHint}>{(a) => <input {...a} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} className="field" />}</Field>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={agreed} onChange={() => { setAgreed(!agreed); try { localStorage.setItem(AGREED_KEY, agreed ? "0" : "1"); } catch { /* ask again next time */ } }} className="mt-0.5 size-4 accent-(--course)" />
          <span>{c.agree}</span>
        </label>
        <p className="text-sm text-soft">{c.noContacts}</p>
        {error && <p role="alert" className="rounded-md bg-stop-soft px-3 py-2 text-sm text-stop">{error}</p>}
        <Button tone="primary" type="submit" disabled={busy} className="w-full">{busy ? c.posting : c.publish}</Button>
      </div>
    </form>
  );
}

function PostCard({ post: p, backend, index }: { post: FeedPost; backend: Backend; index: number }) {
  const { t, lang } = useT();
  const c = t.community;
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [reporting, setReporting] = useState(false);
  const [name] = useDisplayName();
  const { about } = useAppState();
  const now = Date.now();

  const act = async (update: Parameters<Backend["change"]>[0], done?: string) => {
    try {
      await backend.change(update);
      if (done) toast(done);
    } catch {
      toast(t.toast.failed, "stop");
    }
  };
  const sendReply = () => {
    if (reply.trim().length < 2) return;
    if (CONTACTS.test(reply)) return toast(c.noContacts, "stop");
    const body = reply.trim().slice(0, LIMITS.reply);
    setReply("");
    void act((m) => ({ ...m, replies: [...m.replies, { id: newId(), postId: p.id, body, name: name.trim() || "?", color: about.color, createdAt: Date.now() }].slice(-LIMITS.replies) }));
  };

  return (
    <li className="enter rounded-xl border border-line bg-paper p-5" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <div className="flex items-start gap-3">
        <Avatar name={p.name} color={p.color} size={40} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-semibold">{p.name}</span>
            {p.mine && <span className="text-soft">({c.you})</span>}
            <span className="text-soft">{ago(p.createdAt, now, lang)}</span>
            <Tag tone={p.kind === "group" ? "water" : p.kind === "resource" ? "land" : p.kind === "story" ? "ochre" : "course"}>{c.kinds[p.kind]}</Tag>
            {p.subject && <Tag><SubjectIcon id={p.subject} className="size-3.5" />{pick(getSubject(p.subject).short, lang)}</Tag>}
          </p>
          <h3 className="mt-2 font-sans text-lg leading-snug font-semibold">{p.title}</h3>
          <p className="mt-1 whitespace-pre-wrap break-words">{p.body}</p>
          {p.url && p.url.startsWith("https://") && (
            <a href={p.url} target="_blank" rel="noreferrer noopener nofollow ugc" className="link mt-2 inline-block break-all text-sm">{p.url}</a>
          )}
          <div className="mt-3 -ml-2 flex flex-wrap items-center gap-1">
            <button type="button" disabled={!backend.canWrite || p.mine} aria-pressed={p.helpedByMe} onClick={() => void act((m) => ({ ...m, helpful: m.helpful.includes(p.id) ? m.helpful.filter((x) => x !== p.id) : [...m.helpful, p.id] }))} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm disabled:opacity-60", p.helpedByMe ? "text-course" : "text-soft hover:bg-wash hover:text-ink")}>
              <ThumbsUp aria-hidden className={clsx("size-4", p.helpedByMe && "pop fill-current")} />{c.helpful} <span className="num">{p.helpful}</span>
            </button>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-soft hover:bg-wash hover:text-ink">
              <MessageCircle aria-hidden className="size-4" />{c.replies(p.replies.length)}
            </button>
            {p.kind === "group" && (
              <button type="button" disabled={!backend.canWrite || p.mine} aria-pressed={p.joinedByMe} onClick={() => void act((m) => ({ ...m, joined: m.joined.includes(p.id) ? m.joined.filter((x) => x !== p.id) : [...m.joined, p.id] }))} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm disabled:opacity-60", p.joinedByMe ? "text-water" : "text-soft hover:bg-wash hover:text-ink")}>
                {p.joinedByMe ? <UsersRound aria-hidden className="size-4" /> : <UserPlus aria-hidden className="size-4" />}
                {p.joinedByMe ? c.joined : c.join} <span className="num">· {c.members(p.members)}</span>
              </button>
            )}
            {!p.mine && backend.canWrite && (
              <button type="button" onClick={() => setReporting(!reporting)} className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-soft hover:bg-wash hover:text-stop">
                <Flag aria-hidden className="size-4" />{c.report}
              </button>
            )}
            {p.mine && (
              <button type="button" onClick={() => { if (confirm(c.confirmRemove)) void act((m) => ({ ...m, posts: m.posts.filter((x) => x.id !== p.id), replies: m.replies.filter((r) => r.postId !== p.id) })); }} className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-soft hover:bg-stop-soft hover:text-stop">
                <Trash2 aria-hidden className="size-4" />{c.remove}
              </button>
            )}
          </div>
          {reporting && (
            <div className="unfold mt-2 rounded-lg bg-wash p-3">
              <p className="mb-2 text-sm font-medium">{c.reportReason}</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(c.reasons) as (keyof typeof c.reasons)[]).map((r) => (
                  <button key={r} type="button" onClick={() => { setReporting(false); void act((m) => ({ ...m, reports: [...m.reports, { postId: p.id, reason: r, at: Date.now() }].slice(-50) }), c.reported); }} className="min-h-9 rounded-full border border-line-strong bg-paper px-3 text-sm hover:border-stop hover:text-stop">
                    {c.reasons[r]}
                  </button>
                ))}
              </div>
            </div>
          )}
          {open && (
            <div className="unfold mt-3 border-t border-line pt-3">
              <ul className="space-y-3">
                {p.replies.map((r) => (
                  <li key={r.id} className="flex gap-2.5">
                    <Avatar name={r.name} color={r.color} size={28} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm"><span className="font-semibold">{r.name}</span> <span className="text-soft">{ago(r.createdAt, now, lang)}</span>
                        {r.mine && <button type="button" onClick={() => void act((m) => ({ ...m, replies: m.replies.filter((x) => x.id !== r.id) }))} className="ml-2 text-soft underline hover:text-stop">{c.remove}</button>}
                      </p>
                      <p className="whitespace-pre-wrap break-words text-[0.9375rem]">{r.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {backend.canWrite && (
                <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); sendReply(); }}>
                  <label className="sr-only" htmlFor={`reply-${p.id}`}>{c.reply}</label>
                  <input id={`reply-${p.id}`} value={reply} maxLength={LIMITS.reply} onChange={(e) => setReply(e.target.value)} placeholder={c.reply} className="field min-h-10" />
                  <Button type="submit" tone="primary" className="min-h-10">{c.send}</Button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function Weekly({ onDiscuss }: { onDiscuss: (p: Problem, title: string) => void }) {
  const { t, lang } = useT();
  const now = useToday();
  const problems = weeklyProblems(now, 4);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {problems.map((p, i) => (
        <ProblemCard key={p.id} problem={p} current={i === 0} onDiscuss={() => onDiscuss(p, `${t.community.tabs.weekly}: ${pick(p.title, lang)}`)} />
      ))}
    </div>
  );
}

function ProblemCard({ problem: p, current, onDiscuss }: { problem: Problem; current: boolean; onDiscuss: () => void }) {
  const { t, lang } = useT();
  const w = t.community.weekly;
  const { solved } = useAppState();
  const ready = useReady();
  const done = ready && solved.includes(p.id);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | "numeric" | null>(null);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const check = () => {
    if (!/\d/.test(answer)) return setResult("numeric");
    if (checkAnswer(p, answer)) {
      setResult("right");
      celebrate();
      store.set((s) => ({ ...s, solved: s.solved.includes(p.id) ? s.solved : [...s.solved, p.id] }));
    } else setResult("wrong");
  };
  return (
    <article className={clsx("rounded-xl border p-5", current ? "border-course bg-course-soft/40 lg:col-span-2" : "border-line")} style={{ ["--hue" as string]: getSubject(p.subject).hue }}>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <Tag tone={current ? "course" : "plain"}>{current ? w.thisWeek : w.earlier}</Tag>
        <Tag><SubjectIcon id={p.subject} className="size-3.5" />{pick(getSubject(p.subject).name, lang)}</Tag>
        {done && <Tag tone="water">{w.solved}</Tag>}
      </p>
      <h3 className={clsx("mt-3", current && "text-2xl")}>{pick(p.title, lang)}</h3>
      <p className="mt-2 max-w-[65ch] text-lg">{pick(p.body, lang)}</p>
      <form className="mt-4 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <label className="sr-only" htmlFor={`ans-${p.id}`}>{w.answer}</label>
        <input id={`ans-${p.id}`} inputMode="decimal" value={answer} onChange={(e) => { setAnswer(e.target.value); setResult(null); }} placeholder={w.answer} className="field" />
        <Button type="submit" tone="primary">{w.check}</Button>
      </form>
      {result && (
        <p role="status" className={clsx("mt-2 text-sm font-medium", result === "right" ? "pop text-water" : "text-stop")}>
          {result === "right" ? w.right : result === "wrong" ? w.wrong : w.numeric}
        </p>
      )}
      <div className="mt-3 -ml-4 flex flex-wrap gap-1">
        <Button tone="quiet" aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb aria-hidden className="size-4" />{w.hint}</Button>
        <Button tone="quiet" aria-expanded={solution} onClick={() => setSolution(!solution)}>{w.solution}</Button>
        <Button tone="quiet" onClick={onDiscuss}><MessageCircle aria-hidden className="size-4" />{w.discuss}</Button>
      </div>
      {hint && <p className="unfold mt-2 rounded-lg bg-land-soft px-3 py-2 text-land-ink">{pick(p.hint, lang)}</p>}
      {solution && <p className="unfold mt-2 rounded-lg bg-wash px-3 py-2">{pick(p.solution, lang)}</p>}
    </article>
  );
}

function Members({ backend, all }: { backend: Backend; all: Everyone }) {
  const { t, lang } = useT();
  const c = t.community;
  const ready = useReady();
  const { profile, about } = useAppState();
  const [name] = useDisplayName();
  const people = Object.entries(all).filter(([, d]) => d.member !== null) as [string, { member: MemberCard }][];
  const listed = all[backend.me]?.member != null;

  const toggleMe = async () => {
    if (!profile) return;
    const card: MemberCard | null = listed
      ? null
      : { name: name.trim() || profile.name.split(/\s+/)[0]!, username: about.username, color: about.color, city: about.city || profile.region, country: profile.country, subjects: [profile.primarySubject, ...profile.secondarySubjects], bio: about.bio.slice(0, 300), level: profile.level };
    if (card && (CONTACTS.test(card.bio) || CONTACTS.test(card.name))) return toast(c.noContacts, "stop");
    try {
      await backend.change((m) => ({ ...m, member: card }));
      store.set((s) => ({ ...s, about: { ...s.about, showInCommunity: card !== null } }));
      toast(t.toast.saved);
    } catch {
      toast(t.toast.failed, "stop");
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[62ch] text-soft">{c.people.intro}</p>
        {ready && backend.canWrite && (profile ? <Button tone={listed ? "outline" : "primary"} onClick={() => void toggleMe()}>{listed ? c.people.hideMe : c.people.showMe}</Button> : <p className="text-soft">{c.people.needProfile}</p>)}
      </div>
      {people.length === 0 ? (
        <Empty title={c.people.none} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {people.map(([id, { member: m }], i) => (
            <li key={id} className="enter rounded-xl border border-line p-4" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="flex items-center gap-3">
                <Avatar name={m.name} color={m.color} size={48} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{m.name}{id === backend.me && <span className="font-normal text-soft"> ({c.you})</span>}</p>
                  <p className="truncate text-sm text-soft">{[m.username && `@${m.username}`, m.city, m.country && countryName(m.country, lang)].filter(Boolean).join(", ")}</p>
                </div>
              </div>
              {m.bio && <p className="mt-3 line-clamp-3 text-[0.9375rem]">{m.bio}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.subjects.slice(0, 3).map((s) => <Tag key={s}><SubjectIcon id={s} className="size-3.5" />{pick(getSubject(s).short, lang)}</Tag>)}
                {m.level in t.levels && <Tag tone="course">{t.levels[m.level as keyof typeof t.levels].label}</Tag>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Rules() {
  const { t } = useT();
  const c = t.community;
  return (
    <div className="max-w-3xl">
      <ul className="space-y-5">
        {c.rules.map(([title, body]) => (
          <li key={title} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3">
            <span aria-hidden className="mt-2 size-3 rounded-full border-2 border-course" />
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-soft">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8"><Notice tone="water" title={c.tellAdult} /></div>
    </div>
  );
}
