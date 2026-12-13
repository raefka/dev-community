import { notFound } from "next/navigation";
import Navbar from "@/app/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Bell,
  BellRing,
  CalendarDays,
  Check,
  Code2,
  Compass,
  FileText,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TicketCheck,
  UserPlus,
} from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n/dictionaries";

const FEATURE_META = [
  {
    key: "chat",
    icon: MessageSquare,
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    key: "events",
    icon: CalendarDays,
    gradient: "from-indigo-500 to-violet-500",
  },
  {
    key: "projects",
    icon: Code2,
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    key: "cv",
    icon: FileText,
    gradient: "from-fuchsia-500 to-pink-500",
  },
  {
    key: "booking",
    icon: TicketCheck,
    gradient: "from-amber-500 to-orange-500",
  },
  {
    key: "notifications",
    icon: BellRing,
    gradient: "from-sky-500 to-blue-500",
  },
  {
    key: "telegram",
    icon: Send,
    gradient: "from-cyan-500 to-sky-500",
  },
  {
    key: "auth",
    icon: ShieldCheck,
    gradient: "from-rose-500 to-red-500",
  },
] as const;

const STAT_META = [
  { icon: MessageSquare, key: "chat" },
  { icon: CalendarDays, key: "events" },
  { icon: FileText, key: "cv" },
  { icon: Code2, key: "projects" },
] as const;

const STEP_ICONS = [UserPlus, Compass, Sparkles, Bell] as const;

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  const footerLinks = [
    { name: t.nav.home, link: `/${lang}` },
    { name: t.nav.events, link: `/${lang}/events` },
    { name: t.nav.projects, link: `/${lang}/projects` },
    { name: t.nav.cv, link: `/${lang}/cv` },
    { name: t.nav.chat, link: `/${lang}/chat` },
  ];

  const features = FEATURE_META.map((meta) => ({
    ...meta,
    ...t.home.features.items[meta.key],
  }));

  const stats = STAT_META.map(({ icon, key }) => ({
    icon,
    key,
    ...t.home.stats[key],
  }));

  const steps = t.home.howItWorks.steps.map((step, i) => ({
    icon: STEP_ICONS[i],
    step: `0${i + 1}`,
    ...step,
  }));

  const chips = [
    t.home.chips.free,
    t.home.chips.chat,
    t.home.chips.cv,
    t.home.chips.projects,
    t.home.chips.telegram,
    t.home.chips.googleSso,
  ];

  return (
    <>
      <Navbar lang={lang} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-zinc-950">
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 -right-20 h-96 w-96 rounded-full bg-purple-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 sm:pt-28">
          <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="text-center lg:text-start">
              <Badge
                variant="outline"
                className="gap-1.5 rounded-full border-white/15 bg-white/5 px-3 py-1 text-white/80 hover:bg-white/10"
              >
                <Sparkles className="size-3.5 text-amber-400" />
                {t.home.badge}
              </Badge>

              <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl xl:text-6xl">
                {t.home.heroTitle1}{" "}
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {t.home.heroTitleGradient}
                </span>{" "}
                {t.home.heroTitle2}
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-zinc-400 sm:text-lg lg:mx-0">
                {t.home.heroSubtitle}
              </p>

              <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
                <Button
                  size="lg"
                  render={<a href={`/${lang}/signup`} />}
                  className="h-12 bg-white px-8 text-base text-zinc-950 hover:bg-zinc-200"
                >
                  {t.home.getStarted}
                  <ArrowRight data-icon="inline-end" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={<a href={`/${lang}/events`} />}
                  className="h-12 border-white/20 bg-white/10 px-8 text-base text-white hover:bg-white/20"
                >
                  {t.home.exploreEvents}
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-zinc-500 lg:justify-start">
                {chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* App preview */}
            <div className="relative mx-auto w-full max-w-md lg:mx-0">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-indigo-500/30 via-purple-500/20 to-pink-500/30 blur-3xl" />

              <div className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-2 shadow-2xl backdrop-blur-xl">
                <div className="overflow-hidden rounded-2xl bg-zinc-950 ring-1 ring-white/10">
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                    <span className="size-2.5 rounded-full bg-red-400/80" />
                    <span className="size-2.5 rounded-full bg-amber-400/80" />
                    <span className="size-2.5 rounded-full bg-emerald-400/80" />
                    <span className="mx-auto rounded-md bg-white/5 px-3 py-1 text-[10px] font-medium text-zinc-400">
                      dev-community.app
                    </span>
                  </div>

                  <div className="flex gap-2 border-b border-white/5 px-4 py-2.5 text-[11px] font-medium">
                    <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-indigo-300">
                      # general
                    </span>
                    <span className="rounded-full px-3 py-1 text-zinc-500">
                      # react
                    </span>
                    <span className="rounded-full px-3 py-1 text-zinc-500">
                      # career
                    </span>
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex items-start gap-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-[10px] font-bold text-white">
                        AL
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-zinc-400">
                          Alex · 10:24
                        </p>
                        <p className="mt-0.5 rounded-xl rounded-tl-sm bg-white/5 px-3 py-2 text-xs text-zinc-300">
                          Anyone going to the React meetup this Friday?
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-[10px] font-bold text-white">
                        SK
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-zinc-400">
                          Sara · 10:25
                        </p>
                        <p className="mt-0.5 rounded-xl rounded-tl-sm bg-white/5 px-3 py-2 text-xs text-zinc-300">
                          Booked my seat! Just finished my CV review too 🚀
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
                      <span className="flex size-6 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-400">
                        <FileText className="size-3.5" />
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        CV score improved to{" "}
                        <span className="font-semibold text-white">92</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating CV score */}
              <div className="absolute -bottom-6 -left-4 hidden w-44 rounded-2xl border border-white/10 bg-zinc-900/90 p-4 shadow-xl backdrop-blur sm:block">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                    CV Score
                  </span>
                  <FileText className="size-4 text-fuchsia-400" />
                </div>
                <div className="mt-2 flex items-end gap-1">
                  <span className="text-3xl font-semibold text-white">92</span>
                  <span className="mb-1 text-xs text-zinc-400">/100</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-400" />
                </div>
              </div>

              {/* Floating project */}
              <div className="absolute -right-4 -top-5 hidden w-48 rounded-2xl border border-white/10 bg-zinc-900/90 p-4 shadow-xl backdrop-blur sm:block">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <Code2 className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      Dev Community
                    </p>
                    <p className="truncate text-[10px] text-zinc-400">
                      TypeScript · Next.js
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3 text-[10px] text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Star className="size-3 text-amber-400" /> 248
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="size-3" /> 32
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.key}
              className="flex items-start gap-4 rounded-2xl border border-zinc-100 bg-zinc-50/60 p-5 transition-colors hover:border-zinc-200 hover:bg-white"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
                <stat.icon className="size-5" />
              </span>
              <div>
                <div className="text-lg font-semibold text-zinc-900">
                  {stat.value}
                </div>
                <p className="mt-0.5 text-sm text-zinc-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative bg-zinc-50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <Badge className="rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/20">
              {t.home.features.badge}
            </Badge>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              {t.home.features.title}
            </h2>
            <p className="mt-4 text-pretty text-base text-zinc-500">
              {t.home.features.subtitle}
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group relative overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-zinc-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/5 hover:ring-zinc-300"
              >
                <div
                  className={`mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg shadow-zinc-900/10`}
                >
                  <feature.icon className="size-6" />
                </div>
                <h3 className="text-base font-semibold text-zinc-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  {feature.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">
                  <span
                    className={`size-1.5 rounded-full bg-gradient-to-br ${feature.gradient}`}
                  />
                  {feature.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spotlight: new features */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <Badge className="rounded-full bg-fuchsia-50 text-fuchsia-600 ring-1 ring-fuchsia-500/20">
              <Sparkles className="size-3.5" />
              {t.home.spotlight.badge}
            </Badge>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              {t.home.spotlight.title}
            </h2>
            <p className="mt-4 text-pretty text-base text-zinc-500">
              {t.home.spotlight.subtitle}
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {/* AI CV analyzer */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-700 p-8 text-white sm:p-10">
              <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-fuchsia-500/30 blur-3xl" />

              <div className="relative grid gap-8 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                    <FileText className="size-3.5" />
                    {t.home.spotlight.cv.eyebrow}
                  </span>
                  <h3 className="mt-4 text-balance text-2xl font-semibold tracking-tight">
                    {t.home.spotlight.cv.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-indigo-100">
                    {t.home.spotlight.cv.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-indigo-50">
                    {t.home.spotlight.cv.points.map((point) => (
                      <li key={point} className="flex items-center gap-2">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                          <Check className="size-3" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <Button
                    size="lg"
                    render={<a href={`/${lang}/cv`} />}
                    className="mt-7 h-11 bg-white px-6 text-sm text-indigo-700 hover:bg-indigo-50"
                  >
                    {t.home.spotlight.cv.cta}
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>

                <div className="flex justify-center">
                  <div
                    className="flex size-32 items-center justify-center rounded-full"
                    style={{
                      background:
                        "conic-gradient(#ffffff 92%, rgba(255,255,255,0.18) 0)",
                    }}
                  >
                    <div className="flex size-24 flex-col items-center justify-center rounded-full bg-indigo-700 text-center">
                      <span className="text-2xl font-bold">92</span>
                      <span className="text-[10px] uppercase tracking-wider text-white/60">
                        score
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Project showcase */}
            <div className="relative overflow-hidden rounded-3xl bg-white p-8 ring-1 ring-zinc-200 sm:p-10">
              <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-emerald-500/10 blur-2xl" />

              <div className="relative grid gap-8 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600 ring-1 ring-emerald-500/20">
                    <Code2 className="size-3.5" />
                    {t.home.spotlight.projects.eyebrow}
                  </span>
                  <h3 className="mt-4 text-balance text-2xl font-semibold tracking-tight text-zinc-900">
                    {t.home.spotlight.projects.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-zinc-500">
                    {t.home.spotlight.projects.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-zinc-600">
                    {t.home.spotlight.projects.points.map((point) => (
                      <li key={point} className="flex items-center gap-2">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <Check className="size-3" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <Button
                    size="lg"
                    render={<a href={`/${lang}/projects`} />}
                    className="mt-7 h-11 bg-zinc-900 px-6 text-sm text-white hover:bg-zinc-800"
                  >
                    {t.home.spotlight.projects.cta}
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>

                <div className="flex justify-center">
                  <div className="w-48 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 shadow-sm">
                    <div className="h-16 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500" />
                    <p className="mt-3 text-sm font-semibold text-zinc-900">
                      Portfolio App
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-zinc-500 ring-1 ring-zinc-200">
                        React
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-zinc-500 ring-1 ring-zinc-200">
                        Next.js
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-zinc-500 ring-1 ring-zinc-200">
                        TS
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="size-3" /> 12
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Code2 className="size-3" /> repo
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <Badge className="rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/20">
              {t.home.howItWorks.badge}
            </Badge>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              {t.home.howItWorks.title}
            </h2>
            <p className="mt-4 text-base text-zinc-500">
              {t.home.howItWorks.subtitle}
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.step}
                className="relative flex flex-col gap-4 rounded-2xl bg-white p-6 ring-1 ring-zinc-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-zinc-900/5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-sm shadow-indigo-600/30">
                    <step.icon className="size-5" />
                  </div>
                  <span className="font-mono text-2xl font-semibold text-zinc-200">
                    {step.step}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-zinc-900">
                  {step.title}
                </h3>
                <p className="text-sm leading-6 text-zinc-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-8 py-16 text-center sm:px-16">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-pink-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-0 h-64 w-64 rounded-full bg-emerald-600/20 blur-3xl" />
            <div className="relative">
              <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {t.home.cta.title}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-zinc-400">
                {t.home.cta.subtitle}
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  render={<a href={`/${lang}/signup`} />}
                  className="h-12 bg-white px-8 text-base text-zinc-950 hover:bg-zinc-200"
                >
                  {t.home.cta.signup}
                  <ArrowRight data-icon="inline-end" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={<a href={`/${lang}/login`} />}
                  className="h-12 border-white/20 bg-white/10 px-8 text-base text-white hover:bg-white/20"
                >
                  {t.home.cta.login}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="flex flex-col items-center justify-between gap-8 sm:flex-row">
            <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-start">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                <span className="flex size-7 items-center justify-center rounded-lg bg-zinc-950 font-mono text-xs font-bold text-white">
                  {"</>"}
                </span>
                {t.home.footer.brand}
              </div>
              <p className="max-w-xs text-xs text-zinc-400">
                {t.home.heroSubtitle}
              </p>
            </div>

            <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-zinc-500">
              {footerLinks.map((item) => (
                <a
                  key={item.link}
                  href={item.link}
                  className="transition-colors hover:text-zinc-900"
                >
                  {item.name}
                </a>
              ))}
            </nav>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-zinc-100 pt-6 sm:flex-row">
            <p className="text-xs text-zinc-400">
              {t.home.footer.copyright.replace(
                "{year}",
                String(new Date().getFullYear()),
              )}
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
              <Sparkles className="size-3.5 text-indigo-400" />
              {t.home.badge}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
