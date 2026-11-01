"use client";

import { useCallback, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useLocale } from "@/lib/i18n/locale-provider";

import { projectsService } from "../services/projects.service";

import type { ProjectFormValues } from "../types/projects.types";

const GITHUB_REPO_URL =
  /^https?:\/\/(www\.)?github\.com\/[^/\s]+\/[^/\s]+\/?$/i;

type UseProjectFormOptions =
  | { mode: "create" }
  | { mode: "update"; projectId: number; initialData?: ProjectFormValues };

export function useProjectForm(options: UseProjectFormOptions) {
  const { t } = useLocale();
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = z.object({
    title: z
      .string()
      .trim()
      .min(2, t.projects.validation.title)
      .max(120, t.projects.validation.title),
    description: z
      .string()
      .max(5000, t.projects.validation.description),
    repoUrl: z
      .string()
      .trim()
      .regex(GITHUB_REPO_URL, t.projects.validation.repoUrl),
    demoUrl: z
      .string()
      .url(t.projects.validation.url)
      .or(z.literal("")),
    image: z.string(),
    technologies: z.array(z.object({ value: z.string() })),
    features: z.array(z.object({ value: z.string() })),
  });

  type FormValues = z.infer<typeof schema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: {
      title: "",
      description: "",
      repoUrl: "",
      demoUrl: "",
      image: "",
      technologies: [],
      features: [],
      ...(options.mode === "update" && options.initialData
        ? options.initialData
        : {}),
    },
  });

  const onSubmit = useCallback(
    async (values: FormValues) => {
      setSaving(true);
      setServerError(null);

      try {
        if (options.mode === "create") {
          await projectsService.createProject(values);
        } else {
          await projectsService.updateProject(options.projectId, values);
        }

        return true;
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : "Something went wrong",
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [options],
  );

  const handleSubmit = form.handleSubmit(onSubmit as never);

  return {
    form: form as UseFormReturn<ProjectFormValues>,
    saving,
    serverError,
    onSubmit: handleSubmit,
  };
}
