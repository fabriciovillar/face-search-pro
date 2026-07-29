"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { getErrorMessage } from "@/lib/errors";
import {
  GENDER_LABELS,
  MARITAL_STATUS_LABELS,
  type Gender,
  type MaritalStatus,
  type PersonBasicData,
} from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const personSchema = z.object({
  full_name: z.string().trim().min(3, "El nombre completo debe tener al menos 3 caracteres."),
  dni: z.string().trim().min(6, "El DNI debe tener al menos 6 caracteres."),
  birth_date: z
    .string()
    .min(1, "La fecha de nacimiento es obligatoria.")
    .refine((value) => new Date(value) <= new Date(), {
      message: "La fecha de nacimiento no puede ser en el futuro.",
    }),
  gender: z.enum(["masculino", "femenino", "otro"] as [Gender, ...Gender[]]),
  marital_status: z.enum([
    "soltero",
    "casado",
    "divorciado",
    "viudo",
    "union_libre",
  ] as [MaritalStatus, ...MaritalStatus[]]),
  birth_place: z.string().trim().min(2, "Indica el lugar de nacimiento."),
  residence_place: z.string().trim().min(2, "Indica el lugar de residencia."),
  email: z
    .string()
    .trim()
    .email("Correo electrónico inválido.")
    .optional()
    .or(z.literal("")),
});

export type PersonFormValues = z.infer<typeof personSchema>;

function calculateAge(birthDate: string): number | null {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const hasHadBirthdayThisYear =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hasHadBirthdayThisYear) age -= 1;
  return age;
}

interface PersonBasicFormProps {
  defaultValues?: Partial<PersonBasicData>;
  submitLabel?: string;
  onSubmit: (data: PersonBasicData) => Promise<void>;
}

export function PersonBasicForm({ defaultValues, submitLabel = "Guardar", onSubmit }: PersonBasicFormProps) {
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PersonFormValues>({
    resolver: zodResolver(personSchema),
    defaultValues: {
      full_name: defaultValues?.full_name ?? "",
      dni: defaultValues?.dni ?? "",
      birth_date: defaultValues?.birth_date ?? "",
      gender: defaultValues?.gender ?? "masculino",
      marital_status: defaultValues?.marital_status ?? "soltero",
      birth_place: defaultValues?.birth_place ?? "",
      residence_place: defaultValues?.residence_place ?? "",
      email: defaultValues?.email ?? "",
    },
  });

  const birthDate = watch("birth_date");
  const age = calculateAge(birthDate);

  async function onValid(values: PersonFormValues) {
    setSubmitError(null);
    try {
      await onSubmit({ ...values, email: values.email || null });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="flex flex-col gap-5">
      {submitError && <Alert variant="destructive">{submitError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="full_name">Nombre completo *</Label>
          <Input id="full_name" placeholder="Ej. María Fernanda López Torres" {...register("full_name")} />
          {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dni">DNI *</Label>
          <Input id="dni" placeholder="Ej. 12345678" {...register("dni")} />
          {errors.dni && <p className="text-xs text-destructive">{errors.dni.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input id="email" type="email" placeholder="correo@ejemplo.com" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="birth_date">Fecha de nacimiento *</Label>
          <Input id="birth_date" type="date" {...register("birth_date")} />
          {errors.birth_date && <p className="text-xs text-destructive">{errors.birth_date.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Edad (calculada automáticamente)</Label>
          <Input value={age !== null ? `${age} años` : "—"} disabled readOnly />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="gender">Género *</Label>
          <Select id="gender" {...register("gender")}>
            {Object.entries(GENDER_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="marital_status">Estado civil *</Label>
          <Select id="marital_status" {...register("marital_status")}>
            {Object.entries(MARITAL_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="birth_place">Lugar de nacimiento *</Label>
          <Input id="birth_place" placeholder="Ciudad, país" {...register("birth_place")} />
          {errors.birth_place && <p className="text-xs text-destructive">{errors.birth_place.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="residence_place">Lugar de residencia *</Label>
          <Input id="residence_place" placeholder="Ciudad, país" {...register("residence_place")} />
          {errors.residence_place && (
            <p className="text-xs text-destructive">{errors.residence_place.message}</p>
          )}
        </div>
      </div>

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : submitLabel}
        </Button>
      </div>
    </form>
  );
}
