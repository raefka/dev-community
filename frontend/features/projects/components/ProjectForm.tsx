"use client";

import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Code2, GitBranch, Loader2, Plus, Save, Trash2 } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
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

import type { ProjectFormValues } from "../types/projects.types";

interface ProjectFormProps {
  form: UseFormReturn<ProjectFormValues>;
  onSubmit: () => void;
  saving: boolean;
  serverError: string | null;
  mode: "create" | "update";
}

export function ProjectForm({
  form,
  onSubmit,
  saving,
  serverError,
  mode,
}: ProjectFormProps) {
  const { t } = useLocale();
  const labels = t.projects.form;

  const technologies = useFieldArray({
    control: form.control,
    name: "technologies",
  });
  const features = useFieldArray({ control: form.control, name: "features" });

  const errors = form.formState.errors;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {serverError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl italic">
            {mode === "create" ? labels.createTitle : labels.editTitle}
          </CardTitle>
          <CardDescription>
            {mode === "create" ? labels.createSubtitle : labels.editSubtitle}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <Field>
            <FieldLabel htmlFor="title">{labels.title} *</FieldLabel>
            <FieldContent>
              <Input
                id="title"
                placeholder={labels.titlePlaceholder}
                aria-invalid={!!errors.title}
                {...form.register("title")}
              />
              <FieldError errors={[{ message: errors.title?.message }]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="description">{labels.description}</FieldLabel>
            <FieldContent>
              <textarea
                id="description"
                rows={5}
                placeholder={labels.descriptionPlaceholder}
                className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                {...form.register("description")}
              />
              <FieldError errors={[{ message: errors.description?.message }]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="repoUrl">
              <GitBranch className="size-4" />
              {labels.repoUrl} *
            </FieldLabel>
            <FieldContent>
              <Input
                id="repoUrl"
                placeholder={labels.repoUrlPlaceholder}
                aria-invalid={!!errors.repoUrl}
                {...form.register("repoUrl")}
              />
              <FieldError errors={[{ message: errors.repoUrl?.message }]} />
            </FieldContent>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="demoUrl">{labels.demoUrl}</FieldLabel>
              <FieldContent>
                <Input
                  id="demoUrl"
                  placeholder={labels.demoUrlPlaceholder}
                  aria-invalid={!!errors.demoUrl}
                  {...form.register("demoUrl")}
                />
                <FieldError errors={[{ message: errors.demoUrl?.message }]} />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="image">{labels.image}</FieldLabel>
              <FieldContent>
                <Input
                  id="image"
                  placeholder={labels.imagePlaceholder}
                  {...form.register("image")}
                />
              </FieldContent>
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl italic">
            <Code2 className="size-5 text-indigo-500" />
            {labels.technologies}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-2">
          {technologies.fields.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {labels.technologyPlaceholder}
            </p>
          )}

          {technologies.fields.map((item, index) => (
            <div key={item.id} className="flex items-center gap-2">
              <Input
                placeholder={labels.technologyPlaceholder}
                {...form.register(`technologies.${index}.value`)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => technologies.remove(index)}
                aria-label={labels.remove}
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
            {labels.addTechnology}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl italic">
            {labels.features}
          </CardTitle>
          <CardDescription>{labels.featurePlaceholder}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-2">
          {features.fields.map((item, index) => (
            <div key={item.id} className="flex items-center gap-2">
              <Input
                placeholder={labels.featurePlaceholder}
                {...form.register(`features.${index}.value`)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => features.remove(index)}
                aria-label={labels.remove}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => features.append({ value: "" })}
          >
            <Plus className="size-4" />
            {labels.addFeature}
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button type="submit" disabled={saving} size="lg">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saving
            ? labels.saving
            : mode === "create"
              ? labels.create
              : labels.update}
        </Button>
      </div>
    </form>
  );
}
