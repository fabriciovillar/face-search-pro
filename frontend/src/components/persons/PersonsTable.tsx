"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { Eye, Search, Trash2, UserRound } from "lucide-react";

import { getFileUrl } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { deletePerson, listPersons } from "@/lib/persons-api";
import { GENDER_LABELS, type PersonListItem } from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PAGE_SIZE = 10;

export function PersonsTable() {
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [skip, setSkip] = React.useState(0);
  const [items, setItems] = React.useState<PersonListItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [personToDelete, setPersonToDelete] = React.useState<PersonListItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
      setSkip(0);
    }, 350);
    return () => clearTimeout(timeout);
  }, [search]);

  const fetchPersons = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listPersons({ search: debouncedSearch || undefined, skip, limit: PAGE_SIZE });
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, skip]);

  React.useEffect(() => {
    fetchPersons();
  }, [fetchPersons]);

  async function handleConfirmDelete() {
    if (!personToDelete) return;
    setDeleting(true);
    try {
      await deletePerson(personToDelete.id);
      setPersonToDelete(null);
      await fetchPersons();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.floor(skip / PAGE_SIZE) + 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o DNI..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button asChild>
          <Link href="/admin/persons/new">Registrar persona</Link>
        </Button>
      </div>

      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Foto</TableHead>
              <TableHead>Nombre completo</TableHead>
              <TableHead>DNI</TableHead>
              <TableHead>Edad</TableHead>
              <TableHead>Género</TableHead>
              <TableHead>Residencia</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  <Spinner className="mx-auto" />
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  No se encontraron personas registradas.
                </TableCell>
              </TableRow>
            ) : (
              items.map((person) => {
                const photoUrl = getFileUrl(person.primary_photo_path);
                return (
                  <TableRow key={person.id}>
                    <TableCell>
                      <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
                        {photoUrl ? (
                          <Image src={photoUrl} alt={person.full_name} fill className="object-cover" />
                        ) : (
                          <UserRound className="h-full w-full p-2 text-muted-foreground" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{person.full_name}</TableCell>
                    <TableCell>{person.dni}</TableCell>
                    <TableCell>{person.age}</TableCell>
                    <TableCell>{GENDER_LABELS[person.gender]}</TableCell>
                    <TableCell>{person.residence_place}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/admin/persons/${person.id}`} aria-label="Ver">
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setPersonToDelete(person)}
                          aria-label="Eliminar"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Página {currentPage} de {totalPages} · {total} persona(s)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={skip === 0}
              onClick={() => setSkip((s) => Math.max(0, s - PAGE_SIZE))}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setSkip((s) => s + PAGE_SIZE)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}

      <Dialog open={!!personToDelete} onOpenChange={(open) => !open && setPersonToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar persona</DialogTitle>
            <DialogDescription>
              ¿Seguro que deseas eliminar a <strong>{personToDelete?.full_name}</strong>? Esta acción
              eliminará también sus fotos, firma, teléfonos, educación y relaciones familiares. No se
              puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPersonToDelete(null)} disabled={deleting}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleting}>
              {deleting ? <Spinner /> : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
