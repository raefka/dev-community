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

const items = [
  { name: "Home", link: "/" },
  { name: "Events", link: "/events" },
  { name: "Chat", link: "/chat" },
  { name: "Login", link: "/login" },
];

const features = [
  {
    icon: MessageSquare,
    title: "Real-Time Chat",
    description:
      "Create, join, and leave topic channels, then exchange messages instantly over WebSockets — no page refresh needed.",
    tag: "WebSocket",
    accent: "bg-blue-500/10 text-blue-600 ring-blue-500/20",
    iconBg: "bg-blue-500/10 text-blue-600",
  },
  {
    icon: CalendarDays,
    title: "Events & Meetups",
    description:
      "Discover tech events with search, filters, and sorting. Create your own meetups, hackathons, and webinars for the community.",
    tag: "Browse & create",
    accent: "bg-indigo-500/10 text-indigo-600 ring-indigo-500/20",
    iconBg: "bg-indigo-500/10 text-indigo-600",
  },
  {
    icon: TicketCheck,
    title: "One-Click Booking",
    description:
      "Reserve your spot in seconds with duplicate-booking protection and participant capacity limits, confirmed instantly.",
    tag: "Capacity aware",
    accent: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
    iconBg: "bg-emerald-500/10 text-emerald-600",
  },
  {
    icon: BellRing,
    title: "Smart Notifications",
    description:
      "Stay in the loop with real-time alerts for bookings, event updates, and new messages — unread badges and mark-all-read included.",
    tag: "Real-time",
    accent: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
    iconBg: "bg-amber-500/10 text-amber-600",
  },
  {
    icon: Send,
    title: "Telegram Integration",
    description:
      "Link your Telegram account and control everything from the bot: /me, /events, /bookings, and /notifications from your phone.",
    tag: "Bot commands",
    accent: "bg-sky-500/10 text-sky-600 ring-sky-500/20",
    iconBg: "bg-sky-500/10 text-sky-600",
  },
  {
    icon: ShieldCheck,
    title: "Secure Authentication",
    description:
      "Sign up with email/password or continue with Google. JWT access tokens with rotating refresh sessions keep you protected.",
    tag: "Google SSO",
    accent: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
    iconBg: "bg-rose-500/10 text-rose-600",
  },
];

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Join the community",
    description:
      "Create your account in seconds with an email or your Google account.",
  },
  {
    icon: Compass,
    step: "02",
    title: "Explore & engage",
    description:
      "Browse events, book your seat, join channels, and start chatting in real time.",
  },
  {
    icon: Bell,
    step: "03",
    title: "Stay connected",
    description:
      "Get notifications everywhere — on the web and directly in Telegram.",
  },
];

const stats = [
  {
    icon: Zap,
    value: "Real-time",
    label: "WebSocket chat & notifications",
  },
  {
    icon: Hash,
    value: "Channels",
    label: "Create, join & leave topics",
  },
  {
    icon: Globe,
    value: "2 platforms",
    label: "Web app & Telegram bot",
  },
  {
    icon: ShieldCheck,
    value: "JWT auth",
    label: "Access + refresh tokens",
  },
];

export default function Home() {
  return (
    <>
      <Navbar>
        <NavBody>
          <NavbarLogo />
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
            Your developer community hub
          </Badge>

          <h1 className="text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Where developers{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              connect, build,
            </span>{" "}
            and grow together.
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-zinc-400 sm:text-lg">
            One place to chat in real time, discover and book tech events, and
            stay in the loop — on the web or straight from your Telegram.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Button
              size="lg"
              render={<a href="/signup" />}
              className="h-12 bg-white px-8 text-base text-zinc-950 hover:bg-zinc-200"
            >
              Get Started
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<a href="/events" />}
              className="h-12 border-white/20 bg-white/10 px-8 text-base text-white hover:bg-white/20"
            >
              Explore Events
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-zinc-500">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Free to join
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Real-time chat
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Telegram bot
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Google SSO
            </span>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.value} className="flex flex-col gap-2">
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
            Features
          </Badge>
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Everything your community needs to thrive
          </h2>
          <p className="mt-4 text-pretty text-base text-zinc-500">
            Six core capabilities, one seamless experience — designed for
            developers who want to connect, share, and ship.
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
              How it works
            </Badge>
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              Up and running in minutes
            </h2>
            <p className="mt-4 text-base text-zinc-500">
              From signup to your first conversation and booking — three simple
              steps.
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
              Ready to join your community?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-zinc-400">
              Create a free account, find your next event, and start a
              conversation today.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                render={<a href="/signup" />}
                className="h-12 bg-white px-8 text-base text-zinc-950 hover:bg-zinc-200"
              >
                Sign Up Free
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<a href="/login" />}
                className="h-12 border-white/20 bg-white/10 px-8 text-base text-white hover:bg-white/20"
              >
                Log In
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
            Dev Community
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
            © {new Date().getFullYear()} Dev Community
          </p>
        </div>
      </footer>
    </>
  );
}
