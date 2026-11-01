import { notFound } from "next/navigation";
import {
  Navbar,
  NavBody,
  NavbarLogo,
  NavItems,
} from "@/components/ui/resizable-navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  CalendarDays,
  TicketCheck,
  BellRing,
  Send,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  UserPlus,
  Compass,
  Bell,
  Hash,
  Globe,
  Zap,
} from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n/dictionaries";

const FEATURE_ICONS = [
  MessageSquare,
  CalendarDays,
  TicketCheck,
  BellRing,
  Send,
  ShieldCheck,
] as const;

const FEATURE_ACCENTS = [
  {
    accent: "bg-blue-500/10 text-blue-600 ring-blue-500/20",
    iconBg: "bg-blue-500/10 text-blue-600",
  },
  {
    accent: "bg-indigo-500/10 text-indigo-600 ring-indigo-500/20",
    iconBg: "bg-indigo-500/10 text-indigo-600",
  },
  {
    accent: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
    iconBg: "bg-emerald-500/10 text-emerald-600",
  },
  {
    accent: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
    iconBg: "bg-amber-500/10 text-amber-600",
  },
  {
    accent: "bg-sky-500/10 text-sky-600 ring-sky-500/20",
    iconBg: "bg-sky-500/10 text-sky-600",
  },
  {
    accent: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
    iconBg: "bg-rose-500/10 text-rose-600",
  },
] as const;

const STEP_ICONS = [UserPlus, Compass, Bell] as const;

const STAT_META = [
  { icon: Zap, key: "realtime" },
  { icon: Hash, key: "channels" },
  { icon: Globe, key: "platforms" },
  { icon: ShieldCheck, key: "jwt" },
] as const;

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  const items = [
    { name: t.nav.home, link: `/${lang}` },
    { name: t.nav.events, link: `/${lang}/events` },
    { name: t.nav.projects, link: `/${lang}/projects` },
    { name: t.nav.chat, link: `/${lang}/chat` },
    { name: t.nav.login, link: `/${lang}/login` },
  ];

  const features = Object.values(t.home.features.items).map((feature, i) => ({
    icon: FEATURE_ICONS[i],
    ...feature,
    ...FEATURE_ACCENTS[i],
  }));

  const steps = t.home.howItWorks.steps.map((step, i) => ({
    icon: STEP_ICONS[i],
    step: `0${i + 1}`,
    ...step,
  }));

  const stats = STAT_META.map(({ icon, key }) => ({
    icon,
    key,
    ...t.home.stats[key],
  }));

  return (
    <>
      <Navbar>
        <NavBody>
          <NavbarLogo label={t.home.footer.brand} />
          <NavItems items={items} />
        </NavBody>
      </Navbar>

      {/* Hero */}
      <section className="relative overflow-hidden bg-zinc-950">
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />

        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 pb-24 pt-32 text-center sm:pt-40">
          <Badge
            variant="outline"
            className="mb-6 gap-1.5 rounded-full border-white/15 bg-white/5 px-3 py-1 text-white/80 hover:bg-white/10"
          >
            <Sparkles className="size-3.5 text-amber-400" />
            {t.home.badge}
          </Badge>

          <h1 className="text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            {t.home.heroTitle1}{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {t.home.heroTitleGradient}
            </span>{" "}
            {t.home.heroTitle2}
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-zinc-400 sm:text-lg">
            {t.home.heroSubtitle}
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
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

          <div className="mt-12 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-zinc-500">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {t.home.chips.free}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {t.home.chips.chat}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {t.home.chips.telegram}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {t.home.chips.googleSso}
            </span>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.key} className="flex flex-col gap-2">
              <stat.icon className="size-5 text-zinc-400" />
              <div className="text-xl font-semibold text-zinc-900">
                {stat.value}
              </div>
              <p className="text-sm text-zinc-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4 rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/20">
            {t.home.features.badge}
          </Badge>
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {t.home.features.title}
          </h2>
          <p className="mt-4 text-pretty text-base text-zinc-500">
            {t.home.features.subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-zinc-900/5 hover:ring-zinc-300"
            >
              <CardHeader>
                <div
                  className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${feature.iconBg}`}
                >
                  <feature.icon className="size-5" />
                </div>
                <CardTitle className="text-base font-semibold text-zinc-900">
                  {feature.title}
                </CardTitle>
                <CardDescription className="text-sm leading-6 text-zinc-500">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Badge
                  variant="outline"
                  className={`mt-2 rounded-full bg-transparent ring-1 ${feature.accent}`}
                >
                  {feature.tag}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <Badge className="mb-4 rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/20">
              {t.home.howItWorks.badge}
            </Badge>
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              {t.home.howItWorks.title}
            </h2>
            <p className="mt-4 text-base text-zinc-500">
              {t.home.howItWorks.subtitle}
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.step} className="relative">
                <div className="flex flex-col gap-4 rounded-2xl bg-white p-8 ring-1 ring-zinc-200">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <step.icon className="size-5" />
                    </div>
                    <span className="text-2xl font-semibold text-zinc-200">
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
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-8 py-16 text-center sm:px-16">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-pink-600/20 blur-3xl" />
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
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-xs font-bold text-white">
              &lt;/&gt;
            </span>
            {t.home.footer.brand}
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-500">
            {items.map((item) => (
              <a
                key={item.link}
                href={item.link}
                className="transition-colors hover:text-zinc-900"
              >
                {item.name}
              </a>
            ))}
          </nav>
          <p className="text-xs text-zinc-400">
            {t.home.footer.copyright.replace(
              "{year}",
              String(new Date().getFullYear()),
            )}
          </p>
        </div>
      </footer>
    </>
  );
}
