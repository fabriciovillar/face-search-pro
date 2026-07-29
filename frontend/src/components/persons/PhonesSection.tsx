"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";

import { getErrorMessage } from "@/lib/errors";
import { createPhone, deletePhone } from "@/lib/persons-api";
import {
  PHONE_STATUS_LABELS,
  PHONE_TYPE_LABELS,
  type Phone,
  type PhoneStatus,
  type PhoneType,
} from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface PhonesSectionProps {
  personId: string;
  phones: Phone[];
  onChange: (phones: Phone[]) => void;
}

const emptyForm = {
  number: "",
  operator: "",
  phone_type: "personal" as PhoneType,
  registered_at: new Date().toISOString().slice(0, 10),
  ended_at: "",
  status: "actual" as PhoneStatus,
};

export function PhonesSection({ personId, phones, onChange }: PhonesSectionProps) {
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
      const created = await createPhone(personId, {
        number: form.number,
        operator: form.operator || null,
        phone_type: form.phone_type,
        registered_at: form.registered_at,
        ended_at: form.ended_at || null,
        status: form.status,
      });
      onChange([...phones, created]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(phoneId: string) {
    setDeletingId(phoneId);
    setError(null);
    try {
      await deletePhone(personId, phoneId);
      onChange(phones.filter((p) => p.id !== phoneId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert variant="destructive">{error}</Alert>}

      {phones.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Operador</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead>Finalización</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {phones.map((phone) => (
                <TableRow key={phone.id}>
                  <TableCell className="font-medium">{phone.number}</TableCell>
                  <TableCell>{phone.operator || "—"}</TableCell>
                  <TableCell>{PHONE_TYPE_LABELS[phone.phone_type]}</TableCell>
                  <TableCell>{phone.registered_at}</TableCell>
                  <TableCell>{phone.ended_at || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={phone.status === "actual" ? "success" : "secondary"}>
                      {PHONE_STATUS_LABELS[phone.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(phone.id)}
                      disabled={deletingId === phone.id}
                    >
                      {deletingId === phone.id ? <Spinner /> : <Trash2 className="h-4 w-4 text-destructive" />}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {phones.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground">No hay teléfonos registrados todavía.</p>
      )}

      {showForm ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-4 rounded-md border p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone-number">Número *</Label>
              <Input
                id="phone-number"
                required
                value={form.number}
                onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone-operator">Operador</Label>
              <Input
                id="phone-operator"
                value={form.operator}
                onChange={(e) => setForm((f) => ({ ...f, operator: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone-type">Tipo</Label>
              <Select
                id="phone-type"
                value={form.phone_type}
                onChange={(e) => setForm((f) => ({ ...f, phone_type: e.target.value as PhoneType }))}
              >
                {Object.entries(PHONE_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone-registered">Fecha de registro *</Label>
              <Input
                id="phone-registered"
                type="date"
                required
                value={form.registered_at}
                onChange={(e) => setForm((f) => ({ ...f, registered_at: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone-ended">Fecha de finalización</Label>
              <Input
                id="phone-ended"
                type="date"
                value={form.ended_at}
                onChange={(e) => setForm((f) => ({ ...f, ended_at: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone-status">Estado</Label>
              <Select
                id="phone-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as PhoneStatus }))}
              >
                {Object.entries(PHONE_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? <Spinner /> : "Agregar teléfono"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)} disabled={saving}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(true)} className="w-fit">
          <Plus className="mr-1 h-4 w-4" /> Agregar teléfono
        </Button>
      )}
    </div>
  );
}
