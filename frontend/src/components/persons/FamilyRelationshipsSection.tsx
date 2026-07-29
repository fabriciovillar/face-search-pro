"use client";

import * as React from "react";
import { Plus, Trash2, UserCheck } from "lucide-react";

import { getErrorMessage } from "@/lib/errors";
import { createFamilyRelationship, deleteFamilyRelationship, searchPersonsLookup } from "@/lib/persons-api";
import {
  FAMILY_RELATION_LABELS,
  type FamilyRelationType,
  type FamilyRelationship,
  type PersonSearchResult,
} from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface FamilyRelationshipsSectionProps {
  personId: string;
  relationships: FamilyRelationship[];
  onChange: (relationships: FamilyRelationship[]) => void;
}

export function FamilyRelationshipsSection({
  personId,
  relationships,
  onChange,
}: FamilyRelationshipsSectionProps) {
  const [showForm, setShowForm] = React.useState(false);
  const [relationshipType, setRelationshipType] = React.useState<FamilyRelationType>("padre");
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<PersonSearchResult[]>([]);
  const [selectedPerson, setSelectedPerson] = React.useState<PersonSearchResult | null>(null);
  const [freeTextName, setFreeTextName] = React.useState("");
  const [searching, setSearching] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!query.trim() || selectedPerson) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await searchPersonsLookup(query, personId);
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query, selectedPerson, personId]);

  function resetForm() {
    setRelationshipType("padre");
    setQuery("");
    setResults([]);
    setSelectedPerson(null);
    setFreeTextName("");
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedPerson && !freeTextName.trim()) {
      setError("Selecciona una persona ya registrada o escribe el nombre del familiar.");
      return;
    }

    setSaving(true);
    try {
      const created = await createFamilyRelationship(personId, {
        relationship_type: relationshipType,
        related_person_id: selectedPerson?.id ?? null,
        related_person_name: selectedPerson ? null : freeTextName.trim(),
      });
      onChange([...relationships, created]);
      resetForm();
      setShowForm(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(relationshipId: string) {
    setDeletingId(relationshipId);
    setError(null);
    try {
      await deleteFamilyRelationship(personId, relationshipId);
      onChange(relationships.filter((r) => r.id !== relationshipId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert variant="destructive">{error}</Alert>}

      {relationships.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Relación</TableHead>
                <TableHead>Familiar</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {relationships.map((rel) => (
                <TableRow key={rel.id}>
                  <TableCell className="font-medium">{FAMILY_RELATION_LABELS[rel.relationship_type]}</TableCell>
                  <TableCell>
                    {rel.related_person_full_name ?? rel.related_person_name ?? "—"}
                    {rel.related_person_dni && (
                      <span className="ml-1 text-xs text-muted-foreground">({rel.related_person_dni})</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {rel.related_person_id ? (
                      <Badge variant="success">Registrado</Badge>
                    ) : (
                      <Badge variant="secondary">Sin registrar</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(rel.id)}
                      disabled={deletingId === rel.id}
                    >
                      {deletingId === rel.id ? <Spinner /> : <Trash2 className="h-4 w-4 text-destructive" />}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {relationships.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground">No hay relaciones familiares registradas todavía.</p>
      )}

      {showForm ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-4 rounded-md border p-4">
          <div className="flex flex-col gap-1.5 sm:w-64">
            <Label htmlFor="relationship-type">Tipo de relación *</Label>
            <Select
              id="relationship-type"
              value={relationshipType}
              onChange={(e) => setRelationshipType(e.target.value as FamilyRelationType)}
            >
              {Object.entries(FAMILY_RELATION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="relationship-search">
              Buscar persona ya registrada (o escribe el nombre abajo si no está registrada)
            </Label>
            {selectedPerson ? (
              <div className="flex items-center justify-between rounded-md border bg-accent/50 px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  {selectedPerson.full_name} ({selectedPerson.dni})
                </span>
                <button
                  type="button"
                  className="text-xs text-muted-foreground underline"
                  onClick={() => setSelectedPerson(null)}
                >
                  Cambiar
                </button>
              </div>
            ) : (
              <div className="relative">
                <Input
                  id="relationship-search"
                  placeholder="Escribe nombre o DNI para buscar..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {searching && <Spinner className="absolute right-2 top-1/2 -translate-y-1/2" />}
                {results.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border bg-background shadow-md">
                    {results.map((person) => (
                      <button
                        type="button"
                        key={person.id}
                        className="block w-full px-3 py-2 text-left text-sm hover:bg-accent"
                        onClick={() => {
                          setSelectedPerson(person);
                          setResults([]);
                        }}
                      >
                        {person.full_name} <span className="text-muted-foreground">({person.dni})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {!selectedPerson && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="relationship-name">Nombre del familiar (si no está registrado)</Label>
              <Input
                id="relationship-name"
                placeholder="Ej. Carlos Pérez"
                value={freeTextName}
                onChange={(e) => setFreeTextName(e.target.value)}
              />
            </div>
          )}

          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? <Spinner /> : "Agregar relación"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              disabled={saving}
            >
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(true)} className="w-fit">
          <Plus className="mr-1 h-4 w-4" /> Agregar relación familiar
        </Button>
      )}
    </div>
  );
}
