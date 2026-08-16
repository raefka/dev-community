"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AtSign,
  CalendarDays,
  Check,
  Code2,
  Copy,
  Cpu,
  GitBranch,
  Hash,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Plus,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { apiFetch } from "@/lib/api";
import { useUserStore, type User } from "@/store/userStore";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EXPERIENCE_LEVELS = ["JUNIOR", "INTERMEDIATE", "SENIOR", "LEAD"] as const;

const EXPERIENCE_PATH: Record<
  (typeof EXPERIENCE_LEVELS)[number],
  { short: string; blurb: string }
> = {
  JUNIOR: { short: "Junior", blurb: "Building foundations" },
  INTERMEDIATE: { short: "Intermediate", blurb: "Growing expertise" },
  SENIOR: { short: "Senior", blurb: "Deep mastery" },
  LEAD: { short: "Lead", blurb: "Driving teams" },
};

// Light-mode tint per well-known technology. Anything not listed falls back
// to a neutral violet chip so new/free-text entries never look broken.
const TECH_TINTS: Record<string, string> = {
  typescript: "border-blue-200 bg-blue-50 text-blue-700",
  javascript: "border-amber-200 bg-amber-50 text-amber-700",
  react: "border-cyan-200 bg-cyan-50 text-cyan-700",
  "next.js": "border-zinc-300 bg-zinc-100 text-zinc-700",
  nextjs: "border-zinc-300 bg-zinc-100 text-zinc-700",
  "node.js": "border-emerald-200 bg-emerald-50 text-emerald-700",
  nodejs: "border-emerald-200 bg-emerald-50 text-emerald-700",
  postgresql: "border-sky-200 bg-sky-50 text-sky-700",
  postgres: "border-sky-200 bg-sky-50 text-sky-700",
  graphql: "border-pink-200 bg-pink-50 text-pink-700",
  docker: "border-blue-200 bg-blue-50 text-blue-700",
  redis: "border-red-200 bg-red-50 text-red-700",
  aws: "border-orange-200 bg-orange-50 text-orange-700",
  prisma: "border-teal-200 bg-teal-50 text-teal-700",
  kubernetes: "border-indigo-200 bg-indigo-50 text-indigo-700",
  tailwind: "border-teal-200 bg-teal-50 text-teal-700",
  "tailwind css": "border-teal-200 bg-teal-50 text-teal-700",
};

function techTint(name: string) {
  return (
    TECH_TINTS[name.trim().toLowerCase()] ??
    "border-violet-200 bg-violet-50 text-violet-700"
  );
}

function formatUpdated(date: Date) {
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return "updated just now";
  if (diffMin < 60) return `updated ${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `updated ${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return `updated ${diffDay}d ago`;
}

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useLocale();
  const { showToast } = useToast();

  const currentUser = useUserStore((s) => s.user);
  const updateUser = useUserStore((s) => s.updateUser);

  const profileId = Number(params?.id);
  const invalidId = !profileId || Number.isNaN(profileId);

  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<User | null>(null);
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    invalidId ? "error" : "loading",
  );
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!mounted || invalidId) return;

    let cancelled = false;

    apiFetch<User>(`/users/${profileId}`)
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, profileId]);

  const schema = z.object({
    name: z.string().min(1, t.profile.validation.nameRequired),
    city: z.string(),
    experienceLevel: z.enum(EXPERIENCE_LEVELS).or(z.literal("")),
    technologies: z.array(z.object({ value: z.string() })),
    softSkills: z.array(z.object({ value: z.string() })),
    githubLink: z
      .string()
      .url(t.profile.validation.invalidUrl)
      .or(z.literal("")),
    linkedinLink: z
      .string()
      .url(t.profile.validation.invalidUrl)
      .or(z.literal("")),
    image: z.string(),
  });

  type FormValues = z.infer<typeof schema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      city: "",
      experienceLevel: "",
      technologies: [],
      softSkills: [],
      githubLink: "",
      linkedinLink: "",
      image: "",
    },
  });

  const technologies = useFieldArray({
    control: form.control,
    name: "technologies",
  });
  const softSkills = useFieldArray({ control: form.control, name: "softSkills" });

  useEffect(() => {
    if (!profile) return;

    form.reset({
      name: profile.name ?? "",
      city: profile.city ?? "",
      experienceLevel: profile.experienceLevel ?? "",
      technologies: profile.technologies.map((value) => ({ value })),
      softSkills: profile.softSkills.map((value) => ({ value })),
      githubLink: profile.githubLink ?? "",
      linkedinLink: profile.linkedinLink ?? "",
      image: profile.image ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const isOwner = !!currentUser && !!profile && currentUser.id === profile.id;

  const onSubmit = async (values: FormValues) => {
    if (!profile) return;

    setSaving(true);

    try {
      const updated = await apiFetch<User>(`/users/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          city: values.city,
          experienceLevel: values.experienceLevel || null,
          technologies: values.technologies
            .map((item) => item.value.trim())
            .filter(Boolean),
          softSkills: values.softSkills
            .map((item) => item.value.trim())
            .filter(Boolean),
          githubLink: values.githubLink || null,
          linkedinLink: values.linkedinLink || null,
          image: values.image || null,
        }),
      });

      setProfile(updated);
      updateUser(updated);
      showToast(t.profile.saved, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.profile.failedUpdate);
    } finally {
      setSaving(false);
    }
  };

  const errors = form.formState.errors;

  if (!mounted || status === "loading") {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#faf9ff]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (status === "error" || !profile) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#faf9ff] px-6">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100">
              <UserRound className="h-7 w-7 text-indigo-600" />
            </div>
            <CardTitle className="text-lg">{t.profile.notFound}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              render={<Link href={`/${lang}`} />}
              variant="outline"
              className="w-full"
            >
              {t.nav.home}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = profile.name
    ? profile.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("")
    : profile.email.slice(0, 2).toUpperCase();

  const joined = new Date(profile.createdAt).toLocaleDateString(lang, {
    month: "long",
    year: "numeric",
  });

  const handle = profile.email.split("@")[0];
  const memberId = `#${String(profile.id).padStart(4, "0")}`;
  const levelIndex = profile.experienceLevel
    ? EXPERIENCE_LEVELS.indexOf(profile.experienceLevel)
    : -1;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast(t.profile.failedUpdate);
    }
  };

  return (
    <main className="min-h-screen bg-[#faf9ff] px-4 py-10 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* Eyebrow */}
        <div className="mb-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-indigo-100" />
          <span className="whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
             Developer Profile
          </span>
          <div className="h-px flex-1 bg-indigo-100" />
        </div>

        {/* Header */}
        <section className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="relative mx-auto shrink-0 sm:mx-0">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[22px] border border-indigo-100 bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_15px_40px_rgba(79,70,229,0.15)]">
              {profile.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.image}
                  alt={profile.name ?? profile.email}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-serif text-3xl font-semibold text-white">
                  {initials}
                </span>
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[#faf9ff] bg-emerald-500" />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              {profile.name || profile.email}
            </h1>

            {profile.experienceLevel && (
              <div className="mt-3 flex items-center justify-center gap-3 sm:justify-start">
                <div className="flex gap-1">
                  {EXPERIENCE_LEVELS.map((level, i) => (
                    <span
                      key={level}
                      className={`h-1.5 w-6 rounded-full ${
                        i <= levelIndex ? "bg-indigo-500" : "bg-indigo-100"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-indigo-600">
                  {t.profile.experienceLevels[profile.experienceLevel]}
                </span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500 sm:justify-start">
              {profile.city && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-indigo-400" />
                  {profile.city}
                </span>
              )}

              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-indigo-400" />
                {t.profile.memberSince} {joined}
              </span>

              <span className="flex items-center gap-1.5">
                <AtSign className="h-4 w-4 text-indigo-400" />
                {handle}
              </span>
            </div>
          </div>
        </section>

        {/* Email */}
        <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white px-4 py-3 shadow-sm">
          <span className="flex min-w-0 items-center gap-2 truncate font-mono text-sm text-slate-600">
            <Mail className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="truncate">{profile.email}</span>
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={copyEmail}
              aria-label="Copy email"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
            >
              <Link2 className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 w-1/2 mx-auto  grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className=" rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <Cpu className="mb-3 h-4 w-4 text-indigo-400" />
            <p className="font-serif text-3xl font-medium">
              {profile.technologies.length}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-slate-400">
              {t.profile.technologies}
            </p>
          </div>
          <div className=" rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <Code2 className="mb-3 h-4 w-4 text-indigo-400" />
            <p className="font-serif text-3xl font-medium">
              {profile.softSkills.length}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-slate-400">
              {t.profile.softSkills}
            </p>
          </div>
          
        </div>

        {isOwner ? (
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-10 space-y-6"
          >
            {/* Personal info */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-xl italic">
                  {t.profile.personalInfo}
                </CardTitle>
                <CardDescription>{t.profile.subtitle}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                <Field>
                  <FieldLabel htmlFor="name">{t.profile.name}</FieldLabel>
                  <FieldContent>
                    <Input
                      id="name"
                      placeholder={t.profile.placeholders.name}
                      aria-invalid={!!errors.name}
                      {...form.register("name")}
                    />
                    <FieldError errors={[{ message: errors.name?.message }]} />
                  </FieldContent>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="city">{t.profile.city}</FieldLabel>
                    <FieldContent>
                      <Input
                        id="city"
                        placeholder={t.profile.placeholders.city}
                        {...form.register("city")}
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="experienceLevel">
                      {t.profile.experienceLevel}
                    </FieldLabel>
                    <FieldContent>
                      <Controller
                        control={form.control}
                        name="experienceLevel"
                        render={({ field }) => (
                          <Select
                            value={field.value || null}
                            onValueChange={(value) => field.onChange(value)}
                          >
                            <SelectTrigger
                              className="w-full"
                              id="experienceLevel"
                            >
                              <SelectValue
                                placeholder={t.profile.selectExperience}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {EXPERIENCE_LEVELS.map((level) => (
                                <SelectItem key={level} value={level}>
                                  {t.profile.experienceLevels[level]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </FieldContent>
                  </Field>
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-xl italic">
                  {t.profile.skills}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                <Field>
                  <FieldLabel>{t.profile.technologies}</FieldLabel>
                  <FieldContent className="space-y-2">
                    {technologies.fields.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        {t.profile.placeholders.technology}
                      </p>
                    )}

                    {technologies.fields.map((item, index) => (
                      <div key={item.id} className="flex items-center gap-2">
                        <Input
                          placeholder={t.profile.placeholders.technology}
                          {...form.register(`technologies.${index}.value`)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => technologies.remove(index)}
                          aria-label={t.profile.remove}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => technologies.append({ value: "" })}
                    >
                      <Plus className="size-4" />
                      {t.profile.addTechnology}
                    </Button>
                  </FieldContent>
                </Field>

                <Field>
                  <FieldLabel>{t.profile.softSkills}</FieldLabel>
                  <FieldContent className="space-y-2">
                    {softSkills.fields.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        {t.profile.placeholders.softSkill}
                      </p>
                    )}

                    {softSkills.fields.map((item, index) => (
                      <div key={item.id} className="flex items-center gap-2">
                        <Input
                          placeholder={t.profile.placeholders.softSkill}
                          {...form.register(`softSkills.${index}.value`)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => softSkills.remove(index)}
                          aria-label={t.profile.remove}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => softSkills.append({ value: "" })}
                    >
                      <Plus className="size-4" />
                      {t.profile.addSoftSkill}
                    </Button>
                  </FieldContent>
                </Field>
              </CardContent>
            </Card>

            {/* Links */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-xl italic">
                  {t.profile.profileLinks}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                <Field>
                  <FieldLabel htmlFor="githubLink">
                    <GitBranch className="size-4" />
                    {t.profile.githubLink}
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="githubLink"
                      placeholder={t.profile.placeholders.githubLink}
                      aria-invalid={!!errors.githubLink}
                      {...form.register("githubLink")}
                    />
                    <FieldError
                      errors={[{ message: errors.githubLink?.message }]}
                    />
                  </FieldContent>
                </Field>

                <Field>
                  <FieldLabel htmlFor="linkedinLink">
                    <Link2 className="size-4" />
                    {t.profile.linkedinLink}
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="linkedinLink"
                      placeholder={t.profile.placeholders.linkedinLink}
                      aria-invalid={!!errors.linkedinLink}
                      {...form.register("linkedinLink")}
                    />
                    <FieldError
                      errors={[{ message: errors.linkedinLink?.message }]}
                    />
                  </FieldContent>
                </Field>

                <Field>
                  <FieldLabel htmlFor="image">{t.profile.image}</FieldLabel>
                  <FieldContent>
                    <Input
                      id="image"
                      placeholder={t.profile.placeholders.image}
                      {...form.register("image")}
                    />
                  </FieldContent>
                </Field>
              </CardContent>
            </Card>

            <div className="flex items-center justify-end gap-3">
              <Button type="submit" disabled={saving} size="lg">
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {saving ? t.profile.saving : t.profile.saveChanges}
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-10 space-y-10">
            {/* Tech stack */}
            <section>
              <div className="mb-4 flex items-baseline gap-4">
                <h2 className="font-serif text-xl italic">
                  {t.profile.technologies}
                </h2>
                <div className="h-px flex-1 bg-indigo-100" />
                <span className="font-mono text-xs text-slate-400">
                  {profile.technologies.length} items
                </span>
              </div>

              {profile.technologies.length === 0 ? (
                <p className="text-sm text-slate-400">—</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profile.technologies.map((tech) => (
                    <span
                      key={tech}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-sm font-medium ${techTint(tech)}`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Soft skills */}
            <section>
              <div className="mb-4 flex items-baseline gap-4">
                <h2 className="font-serif text-xl italic">
                  {t.profile.softSkills}
                </h2>
                <div className="h-px flex-1 bg-indigo-100" />
                <span className="font-mono text-xs text-slate-400">
                  {profile.softSkills.length} items
                </span>
              </div>

              {profile.softSkills.length === 0 ? (
                <p className="text-sm text-slate-400">—</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profile.softSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-violet-100 bg-violet-50/60 px-4 py-1.5 text-sm font-medium text-violet-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Experience path */}
            <section>
              <div className="mb-4 flex items-baseline gap-4">
                <h2 className="font-serif text-xl italic">
                  {t.profile.experiencePath ?? "Experience Path"}
                </h2>
                <div className="h-px flex-1 bg-indigo-100" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {EXPERIENCE_LEVELS.map((level, i) => {
                  const isCurrent = i === levelIndex;
                  const isPast = levelIndex >= 0 && i < levelIndex;
                  return (
                    <div
                      key={level}
                      className={`rounded-2xl border p-4 ${
                        isCurrent
                          ? "border-indigo-300 bg-indigo-50/70 shadow-sm"
                          : "border-indigo-100 bg-white"
                      }`}
                    >
                      <p
                        className={`font-mono text-xs ${
                          isCurrent || isPast
                            ? "text-indigo-400"
                            : "text-slate-300"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </p>
                      <p
                        className={`mt-2 font-semibold ${
                          isCurrent
                            ? "text-indigo-700"
                            : isPast
                              ? "text-slate-700"
                              : "text-slate-300"
                        }`}
                      >
                        {EXPERIENCE_PATH[level].short}
                      </p>
                      <p
                        className={`mt-1 text-sm ${
                          isCurrent || isPast
                            ? "text-slate-500"
                            : "text-slate-300"
                        }`}
                      >
                        {EXPERIENCE_PATH[level].blurb}
                      </p>
                      {isCurrent && (
                        <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] font-medium text-indigo-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                          current
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Links */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-xl italic">
                  {t.profile.profileLinks}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex flex-wrap gap-3">
                {profile.githubLink && (
                  <a
                    href={profile.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <GitBranch className="size-4" />
                    GitHub
                  </a>
                )}

                {profile.linkedinLink && (
                  <a
                    href={profile.linkedinLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <Link2 className="size-4" />
                    LinkedIn
                  </a>
                )}

                {!profile.githubLink && !profile.linkedinLink && (
                  <p className="text-sm text-slate-400">—</p>
                )}
              </CardContent>
            </Card>

            {/* Footer meta */}
            <div className="flex items-center gap-4 pt-4">
              <div className="h-px flex-1 bg-indigo-100" />
              <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-widest text-slate-300">
                UID:{profile.id} · {formatUpdated(new Date(profile.createdAt))}
              </span>
              <div className="h-px flex-1 bg-indigo-100" />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}