"use client";

import { useState } from "react";
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import {
  Calendar,
  Loader2,
  Plus,
  Trash2,
  MapPin,
  Users,
  Tag,
  Gift,
  Mic,
  Link,
  Globe,
  Image,
} from "lucide-react";

import type { EventFormValues } from "../types/events.types";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UploadWidget from "@/features/addevent/components/uploadWidget";

interface EventFormProps {
  form: UseFormReturn<EventFormValues>;
  onSubmit: () => void;
  saving: boolean;
  serverError: string | null;
  mode: "create" | "update";
}

export function EventForm({
  form,
  onSubmit,
  saving,
  serverError,
  mode,
}: EventFormProps) {
  const { t } = useLocale();
  const [image, setImage] = useState(form.getValues("image") || "");

  const tags = useFieldArray({ control: form.control, name: "tags" });
  const gains = useFieldArray({ control: form.control, name: "gains" });
  const speakers = useFieldArray({ control: form.control, name: "speakers" });

  const errors = form.formState.errors;

  const handleImageChange: React.Dispatch<React.SetStateAction<string>> = (value) => {
    const newImage = typeof value === "function" ? value(image) : value;
    setImage(newImage);
    form.setValue("image", newImage);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {serverError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl italic">
            {mode === "create" ? "Create Event" : "Edit Event"}
          </CardTitle>
          <CardDescription>
            {mode === "create"
              ? "Fill in the details to create a new event"
              : "Update your event details"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <Field>
            <FieldLabel htmlFor="title">Title *</FieldLabel>
            <FieldContent>
              <Input
                id="title"
                placeholder="e.g. React Conf 2026"
                aria-invalid={!!errors.title}
                {...form.register("title")}
              />
              <FieldError errors={[{ message: errors.title?.message }]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <FieldContent>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe your event..."
                className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                {...form.register("description")}
              />
            </FieldContent>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="organization">Organization</FieldLabel>
              <FieldContent>
                <Input
                  id="organization"
                  placeholder="e.g. Dev Community"
                  {...form.register("organization")}
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="location">
                <MapPin className="size-4" />
                Location *
              </FieldLabel>
              <FieldContent>
                <Input
                  id="location"
                  placeholder="e.g. Tunis, Tunisia"
                  aria-invalid={!!errors.location}
                  {...form.register("location")}
                />
                <FieldError errors={[{ message: errors.location?.message }]} />
              </FieldContent>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="url">
                <Link className="size-4" />
                Event URL
              </FieldLabel>
              <FieldContent>
                <Input
                  id="url"
                  placeholder="https://..."
                  aria-invalid={!!errors.url}
                  {...form.register("url")}
                />
                <FieldError errors={[{ message: errors.url?.message }]} />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>
                <Globe className="size-4" />
                Format
              </FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="isOnline"
                  render={({ field }) => (
                    <Select
                      value={field.value ? "online" : "offline"}
                      onValueChange={(val) => field.onChange(val === "online")}
                    >
                      <SelectTrigger className="w-full" id="isOnline">
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="offline">In-Person</SelectItem>
                        <SelectItem value="online">Online</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </FieldContent>
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* Date & Capacity */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl italic">
            Date & Capacity
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="startTime">
                <Calendar className="size-4" />
                Start Time *
              </FieldLabel>
              <FieldContent>
                <Input
                  id="startTime"
                  type="datetime-local"
                  aria-invalid={!!errors.startTime}
                  {...form.register("startTime")}
                />
                <FieldError errors={[{ message: errors.startTime?.message }]} />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="endTime">
                <Calendar className="size-4" />
                End Time *
              </FieldLabel>
              <FieldContent>
                <Input
                  id="endTime"
                  type="datetime-local"
                  aria-invalid={!!errors.endTime}
                  {...form.register("endTime")}
                />
                <FieldError errors={[{ message: errors.endTime?.message }]} />
              </FieldContent>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="price">Price (cents)</FieldLabel>
              <FieldContent>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  placeholder="0 for free"
                  {...form.register("price")}
                />
                <FieldError errors={[{ message: errors.price?.message }]} />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="nbrOfParticipants">
                <Users className="size-4" />
                Capacity *
              </FieldLabel>
              <FieldContent>
                <Input
                  id="nbrOfParticipants"
                  type="number"
                  min={1}
                  placeholder="50"
                  aria-invalid={!!errors.nbrOfParticipants}
                  {...form.register("nbrOfParticipants")}
                />
                <FieldError
                  errors={[{ message: errors.nbrOfParticipants?.message }]}
                />
              </FieldContent>
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* Image Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl italic">
            Event Image
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <UploadWidget
              uwConfig={{
                multiple: false,
                cloudName: "dxurkrqmb",
                uploadPreset: "anihub",
              }}
              setImage={handleImageChange}
              type="one"
            />
            {image && (
              <button
                type="button"
                onClick={() => {
                  setImage("");
                  form.setValue("image", "");
                }}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Remove image
              </button>
            )}
          </div>

          {image && (
            <div className="relative overflow-hidden rounded-xl border border-indigo-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt="Event banner"
                className="h-48 w-full object-cover"
              />
            </div>
          )}

          {!image && (
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
              <Image className="mx-auto h-8 w-8 text-slate-300" />
              <p className="text-sm text-slate-400">
                No image uploaded yet. Click the button to upload.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dynamic Arrays */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl italic">
            Details
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Tags */}
          <Field>
            <FieldLabel>
              <Tag className="size-4" />
              Tags
            </FieldLabel>
            <FieldContent className="space-y-2">
              {tags.fields.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  e.g. react, javascript, conference
                </p>
              )}

              {tags.fields.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Input
                    placeholder="e.g. react"
                    {...form.register(`tags.${index}.value`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => tags.remove(index)}
                    aria-label="Remove tag"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => tags.append({ value: "" })}
              >
                <Plus className="size-4" />
                Add Tag
              </Button>
            </FieldContent>
          </Field>

          {/* Gains */}
          <Field>
            <FieldLabel>
              <Gift className="size-4" />
              What Attendees Get
            </FieldLabel>
            <FieldContent className="space-y-2">
              {gains.fields.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  e.g. Certificate, Networking, Swag
                </p>
              )}

              {gains.fields.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Input
                    placeholder="e.g. Certificate of participation"
                    {...form.register(`gains.${index}.value`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => gains.remove(index)}
                    aria-label="Remove gain"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => gains.append({ value: "" })}
              >
                <Plus className="size-4" />
                Add Benefit
              </Button>
            </FieldContent>
          </Field>

          {/* Speakers */}
          <Field>
            <FieldLabel>
              <Mic className="size-4" />
              Speakers
            </FieldLabel>
            <FieldContent className="space-y-2">
              {speakers.fields.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  e.g. John Doe, Jane Smith
                </p>
              )}

              {speakers.fields.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Input
                    placeholder="e.g. John Doe"
                    {...form.register(`speakers.${index}.value`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => speakers.remove(index)}
                    aria-label="Remove speaker"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => speakers.append({ value: "" })}
              >
                <Plus className="size-4" />
                Add Speaker
              </Button>
            </FieldContent>
          </Field>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <Button type="submit" disabled={saving} size="lg">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Calendar className="size-4" />
          )}
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create Event"
              : "Update Event"}
        </Button>
      </div>
    </form>
  );
}
