"use client";

import {
  CalendarDays,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Cpu,
  Check,
} from "lucide-react";
import { useState } from "react";

const technologies = [
  {
    name: "TypeScript",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  {
    name: "React",
    className: "border-cyan-200 bg-cyan-50 text-cyan-700",
  },
  {
    name: "Next.js",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
  {
    name: "Node.js",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    name: "PostgreSQL",
    className: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  {
    name: "GraphQL",
    className: "border-pink-200 bg-pink-50 text-pink-700",
  },
  {
    name: "Docker",
    className: "border-sky-200 bg-sky-50 text-sky-700",
  },
  {
    name: "Redis",
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
  {
    name: "AWS",
    className: "border-orange-200 bg-orange-50 text-orange-700",
  },
  {
    name: "Prisma",
    className: "border-teal-200 bg-teal-50 text-teal-700",
  },
  {
    name: "Kubernetes",
    className: "border-violet-200 bg-violet-50 text-violet-700",
  },
  {
    name: "Tailwind CSS",
    className: "border-cyan-200 bg-cyan-50 text-cyan-700",
  },
];

const softSkills = [
  "Problem Solving",
  "Leadership",
  "Communication",
  "Adaptability",
  "Critical Thinking",
  "Empathy",
  "Mentoring",
  "Strategic Thinking",
];

const experienceLevels = [
  {
    number: "01",
    title: "Junior",
    description: "Building foundations",
  },
  {
    number: "02",
    title: "Mid",
    description: "Growing expertise",
  },
  {
    number: "03",
    title: "Senior",
    description: "Deep mastery",
    current: true,
  },
  {
    number: "04",
    title: "Lead",
    description: "Driving teams",
  },
];

export default function DeveloperProfile() {
  const [copied, setCopied] = useState(false);

  const email = "alex.morgan@dev.io";

  const copyEmail = async () => {
    await navigator.clipboard.writeText(email);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <main className="min-h-screen bg-[#faf9ff] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Top Label */}
        <div className="mb-12 flex items-center gap-5">
          <div className="h-px flex-1 bg-indigo-100" />

          <span className="font-mono text-[11px] font-medium tracking-[0.35em] text-indigo-400">
            DEVELOPER PROFILE
          </span>

          <div className="h-px flex-1 bg-indigo-100" />
        </div>

        {/* ================= HEADER ================= */}
        <section className="grid gap-8 md:grid-cols-[180px_1fr] lg:grid-cols-[180px_1fr]">

          {/* Avatar */}
          <div className="relative mx-auto md:mx-0">
            <div className="h-40 w-40 overflow-hidden rounded-[22px] border border-indigo-100 bg-indigo-50 shadow-[0_15px_40px_rgba(79,70,229,0.08)]">
              <img
                src="/profile.jpg"
                alt="Alex Morgan"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Online status */}
            <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#faf9ff] bg-emerald-500">
              <span className="h-2 w-2 rounded-full bg-white" />
            </div>
          </div>

          {/* Profile Information */}
          <div className="flex flex-col justify-center">

            {/* Name */}
            <h1 className="font-serif text-5xl font-medium tracking-tight text-slate-900 sm:text-6xl">
              Alex Morgan
            </h1>

            {/* Experience indicator */}
            <div className="mt-5 flex items-center gap-4">

              <div className="flex gap-2">
                <span className="h-2 w-10 rounded-full bg-violet-500" />
                <span className="h-2 w-10 rounded-full bg-violet-500" />
                <span className="h-2 w-10 rounded-full bg-violet-500" />
                <span className="h-2 w-10 rounded-full bg-slate-200" />
              </div>

              <span className="font-mono text-xs uppercase tracking-wider text-violet-600">
                Senior
              </span>
            </div>

            {/* Meta information */}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">

              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-violet-500" />
                <span>San Francisco, CA</span>
              </div>

              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-violet-500" />
                <span>Joined March 2022</span>
              </div>

              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-violet-500" />
                <span>@alex_codes</span>
              </div>

            </div>
          </div>
        </section>

        {/* ================= EMAIL ================= */}
        <section className="mt-12">

          <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-white px-5 py-4 shadow-sm">

            <div className="flex min-w-0 items-center gap-3">
              <Mail className="h-5 w-5 shrink-0 text-slate-400" />

              <span className="truncate font-serif text-lg font-medium text-slate-700">
                {email}
              </span>
            </div>

            <div className="ml-4 flex items-center gap-3">

              <button
                onClick={copyEmail}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-violet-600"
                aria-label="Copy email"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>

              <a
                href={`mailto:${email}`}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-violet-600"
                aria-label="Send email"
              >
                <ExternalLink className="h-4 w-4" />
              </a>

            </div>
          </div>
        </section>

        {/* ================= STATS ================= */}
        <section className="mt-12 grid gap-4 sm:grid-cols-3">

          <StatCard
            icon={<Cpu className="h-5 w-5" />}
            value="12"
            label="Technologies"
          />

          <StatCard
            icon={<Code2 className="h-5 w-5" />}
            value="8"
            label="Soft Skills"
          />

          <StatCard
            value="#0001"
            label="Member ID"
          />

        </section>

        {/* ================= TECH STACK ================= */}
        <section className="mt-14">

          <SectionHeading
            title="Tech Stack"
            count={`${technologies.length} items`}
          />

          <div className="mt-6 flex flex-wrap gap-2.5">

            {technologies.map((technology) => (
              <span
                key={technology.name}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-sm ${technology.className}`}
              >
                {technology.name}
              </span>
            ))}

          </div>
        </section>

        {/* ================= SOFT SKILLS ================= */}
        <section className="mt-14">

          <SectionHeading
            title="Soft Skills"
            count={`${softSkills.length} items`}
          />

          <div className="mt-6 flex flex-wrap gap-2.5">

            {softSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-violet-100 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
              >
                {skill}
              </span>
            ))}

          </div>
        </section>

        {/* ================= EXPERIENCE ================= */}
        <section className="mt-14">

          <SectionHeading title="Experience Path" />

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {experienceLevels.map((level) => (
              <ExperienceCard
                key={level.number}
                number={level.number}
                title={level.title}
                description={level.description}
                current={level.current}
              />
            ))}

          </div>
        </section>

        {/* ================= FOOTER ================= */}
        <footer className="mt-20 flex items-center gap-4">

          <div className="h-px flex-1 bg-indigo-100" />

          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
            UID: 1&nbsp;&nbsp;·&nbsp;&nbsp; UPDATED JUST NOW
          </span>

          <div className="h-px flex-1 bg-indigo-100" />

        </footer>

      </div>
    </main>
  );
}

/* =====================================================
   STAT CARD
===================================================== */

function StatCard({
  icon,
  value,
  label,
}: {
  icon?: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

      {icon && (
        <div className="mb-3 text-slate-400">
          {icon}
        </div>
      )}

      <div className="font-serif text-3xl font-medium text-slate-800">
        {value}
      </div>

      <div className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </div>

    </div>
  );
}

/* =====================================================
   SECTION HEADING
===================================================== */

function SectionHeading({
  title,
  count,
}: {
  title: string;
  count?: string;
}) {
  return (
    <div className="flex items-center gap-4">

      <h2 className="font-serif text-2xl font-medium italic text-slate-800">
        {title}
      </h2>

      <div className="h-px flex-1 bg-indigo-100" />

      {count && (
        <span className="font-mono text-xs text-slate-400">
          {count}
        </span>
      )}

    </div>
  );
}

/* =====================================================
   EXPERIENCE CARD
===================================================== */

function ExperienceCard({
  number,
  title,
  description,
  current,
}: {
  number: string;
  title: string;
  description: string;
  current?: boolean;
}) {
  return (
    <div
      className={`
        relative min-h-[142px] rounded-2xl border p-5 transition-all
        ${
          current
            ? "border-violet-300 bg-violet-50 shadow-[0_10px_30px_rgba(139,92,246,0.08)]"
            : "border-slate-200 bg-white hover:border-indigo-200 hover:shadow-sm"
        }
      `}
    >

      <span
        className={`
          font-mono text-xs
          ${current ? "text-violet-500" : "text-slate-400"}
        `}
      >
        {number}
      </span>

      <h3
        className={`
          mt-3 font-medium
          ${current ? "text-violet-900" : "text-slate-700"}
        `}
      >
        {title}
      </h3>

      <p
        className={`
          mt-1 text-sm
          ${current ? "text-violet-500" : "text-slate-400"}
        `}
      >
        {description}
      </p>

      {current && (
        <div className="mt-3 flex items-center gap-2 text-xs text-violet-600">

          <span className="h-2 w-2 rounded-full bg-violet-500" />

          current
        </div>
      )}

    </div>
  );
}