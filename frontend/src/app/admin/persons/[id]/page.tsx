"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { ArrowLeft, Pencil, Trash2, UserRound } from "lucide-react";

import { getFileUrl } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { deletePerson, getPerson, updatePerson } from "@/lib/persons-api";
import {
  GENDER_LABELS,
  MARITAL_STATUS_LABELS,
  type Person,
  type PersonBasicData,
} from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonBasicForm } from "@/components/persons/PersonBasicForm";
import { PhotoGallery } from "@/components/persons/PhotoGallery";
import { SignatureUploader } from "@/components/persons/SignatureUploader";
import { PhonesSection } from "@/components/persons/PhonesSection";
import { EducationSection } from "@/components/persons/EducationSection";
import { FamilyRelationshipsSection } from "@/components/persons/FamilyRelationshipsSection";

export default function PersonDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const personId = params.id;

  const [person, setPerson] = React.useState<Person | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [editingBasicInfo, setEditingBasicInfo] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const fetchPerson = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPerson(personId);
      setPerson(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [personId]);

  React.useEffect(() => {
    fetchPerson();
  }, [fetchPerson]);

  async function handleUpdateBasicInfo(data: PersonBasicData) {
    const updated = await updatePerson(personId, data);
    setPerson(updated);
    setEditingBasicInfo(false);
  }

  async function handleDeletePerson() {
    setDeleting(true);
    try {
      await deletePerson(personId);
      router.push("/admin/persons");
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (error && !person) {
    return <Alert variant="destructive">{error}</Alert>;
  }

  if (!person) return null;

  const photoUrl = getFileUrl(person.photos.find((p) => p.is_primary)?.file_path ?? person.photos[0]?.file_path);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/persons">
            <ArrowLeft className="mr-1 h-4 w-4" /> Volver al listado
          </Link>
        </Button>
        <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(true)}>
          <Trash2 className="mr-1 h-4 w-4" /> Eliminar persona
        </Button>
      </div>

      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 overflow-hidden rounded-full border bg-muted">
          {photoUrl ? (
            <Image src={photoUrl} alt={person.full_name} fill className="object-cover" />
          ) : (
            <UserRound className="h-full w-full p-3 text-muted-foreground" />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{person.full_name}</h1>
          <p className="text-sm text-muted-foreground">
            DNI {person.dni} · {person.age} años · {GENDER_LABELS[person.gender]}
          </p>
        </div>
      </div>

      <Tabs defaultValue="basico">
        <TabsList>
          <TabsTrigger value="basico">Datos básicos</TabsTrigger>
          <TabsTrigger value="fotos">Fotografías</TabsTrigger>
          <TabsTrigger value="firma">Firma</TabsTrigger>
          <TabsTrigger value="telefonos">Teléfonos</TabsTrigger>
          <TabsTrigger value="educacion">Educación</TabsTrigger>
          <TabsTrigger value="familia">Relaciones familiares</TabsTrigger>
        </TabsList>

        <TabsContent value="basico">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Datos básicos</CardTitle>
              {!editingBasicInfo && (
                <Button variant="outline" size="sm" onClick={() => setEditingBasicInfo(true)}>
                  <Pencil className="mr-1 h-4 w-4" /> Editar
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {editingBasicInfo ? (
                <PersonBasicForm
                  submitLabel="Guardar cambios"
                  defaultValues={person}
                  onSubmit={handleUpdateBasicInfo}
                />
              ) : (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <InfoItem label="Nombre completo" value={person.full_name} />
                  <InfoItem label="DNI" value={person.dni} />
                  <InfoItem label="Fecha de nacimiento" value={person.birth_date} />
                  <InfoItem label="Edad" value={`${person.age} años`} />
                  <InfoItem label="Género" value={GENDER_LABELS[person.gender]} />
                  <InfoItem label="Estado civil" value={MARITAL_STATUS_LABELS[person.marital_status]} />
                  <InfoItem label="Lugar de nacimiento" value={person.birth_place} />
                  <InfoItem label="Lugar de residencia" value={person.residence_place} />
                  <InfoItem label="Correo electrónico" value={person.email || "—"} />
                </dl>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fotos">
          <Card>
            <CardHeader>
              <CardTitle>Fotografías</CardTitle>
            </CardHeader>
            <CardContent>
              <PhotoGallery
                personId={person.id}
                photos={person.photos}
                onChange={(photos) => setPerson({ ...person, photos })}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="firma">
          <Card>
            <CardHeader>
              <CardTitle>Firma</CardTitle>
            </CardHeader>
            <CardContent>
              <SignatureUploader
                personId={person.id}
                signaturePath={person.signature_path}
                onChange={(signature_path) => setPerson({ ...person, signature_path })}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="telefonos">
          <Card>
            <CardHeader>
              <CardTitle>Teléfonos</CardTitle>
            </CardHeader>
            <CardContent>
              <PhonesSection
                personId={person.id}
                phones={person.phones}
                onChange={(phones) => setPerson({ ...person, phones })}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="educacion">
          <Card>
            <CardHeader>
              <CardTitle>Educación</CardTitle>
            </CardHeader>
            <CardContent>
              <EducationSection
                personId={person.id}
                records={person.education_records}
                onChange={(education_records) => setPerson({ ...person, education_records })}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="familia">
          <Card>
            <CardHeader>
              <CardTitle>Relaciones familiares</CardTitle>
            </CardHeader>
            <CardContent>
              <FamilyRelationshipsSection
                personId={person.id}
                relationships={person.relationships}
                onChange={(relationships) => setPerson({ ...person, relationships })}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar persona</DialogTitle>
            <DialogDescription>
              ¿Seguro que deseas eliminar a <strong>{person.full_name}</strong>? Se eliminarán también
              sus fotos, firma, teléfonos, educación y relaciones familiares. Esta acción no se puede
              deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)} disabled={deleting}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDeletePerson} disabled={deleting}>
              {deleting ? <Spinner /> : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}
