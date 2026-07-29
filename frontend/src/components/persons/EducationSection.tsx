"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";

import { getErrorMessage } from "@/lib/errors";
import { createEducationRecord, deleteEducationRecord } from "@/lib/persons-api";
import { ACADEMIC_STATUS_LABELS, type AcademicStatus, type EducationRecord } from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface EducationSectionProps {
  personId: string;
  records: EducationRecord[];
  onChange: (records: EducationRecord[]) => void;
}

const emptyForm = {
  school: "",
  institute: "",
  university: "",
  career: "",
  academic_status: "en_curso" as AcademicStatus,
};

export function EducationSection({ personId, records, onChange }: EducationSectionProps) {
  const [showForm, setShowForm] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const created = await createEducationRecord(personId, {
        school: form.school || null,
        institute: form.institute || null,
        university: form.university || null,
        career: form.career || null,
        academic_status: form.academic_status,
      });
      onChange([...records, created]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(recordId: string) {
    setDeletingId(recordId);
    setError(null);
    try {
      await deleteEducationRecord(personId, recordId);
      onChange(records.filter((r) => r.id !== recordId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert variant="destructive">{error}</Alert>}

      {records.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Colegio</TableHead>
                <TableHead>Instituto</TableHead>
                <TableHead>Universidad</TableHead>
                <TableHead>Carrera</TableHead>
                <TableHead>Estado académico</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{record.school || "—"}</TableCell>
                  <TableCell>{record.institute || "—"}</TableCell>
                  <TableCell>{record.university || "—"}</TableCell>
                  <TableCell>{record.career || "—"}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{ACADEMIC_STATUS_LABELS[record.academic_status]}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(record.id)}
                      disabled={deletingId === record.id}
                    >
                      {deletingId === record.id ? (
                        <Spinner />
                      ) : (
                        <Trash2 className="h-4 w-4 text-destructive" />
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {records.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground">No hay registros educativos todavía.</p>
      )}

      {showForm ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-4 rounded-md border p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edu-school">Colegio</Label>
              <Input
                id="edu-school"
                value={form.school}
                onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edu-institute">Instituto</Label>
              <Input
                id="edu-institute"
                value={form.institute}
                onChange={(e) => setForm((f) => ({ ...f, institute: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edu-university">Universidad</Label>
              <Input
                id="edu-university"
                value={form.university}
                onChange={(e) => setForm((f) => ({ ...f, university: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edu-career">Carrera</Label>
              <Input
                id="edu-career"
                value={form.career}
                onChange={(e) => setForm((f) => ({ ...f, career: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="edu-status">Estado académico</Label>
              <Select
                id="edu-status"
                value={form.academic_status}
                onChange={(e) => setForm((f) => ({ ...f, academic_status: e.target.value as AcademicStatus }))}
              >
                {Object.entries(ACADEMIC_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? <Spinner /> : "Agregar registro"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)} disabled={saving}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(true)} className="w-fit">
          <Plus className="mr-1 h-4 w-4" /> Agregar registro educativo
        </Button>
      )}
    </div>
  );
}
