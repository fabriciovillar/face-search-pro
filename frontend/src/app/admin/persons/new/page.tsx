"use client";

import { useRouter } from "next/navigation";

import { createPerson } from "@/lib/persons-api";
import type { PersonBasicData } from "@/types/person";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PersonBasicForm } from "@/components/persons/PersonBasicForm";

export default function NewPersonPage() {
  const router = useRouter();

  async function handleSubmit(data: PersonBasicData) {
    const person = await createPerson(data);
    router.push(`/admin/persons/${person.id}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Registrar persona</h1>
        <p className="text-sm text-muted-foreground">
          Completa los datos básicos. Una vez guardado, podrás agregar fotografías, firma,
          teléfonos, educación y relaciones familiares.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos básicos</CardTitle>
          <CardDescription>Todos los campos marcados con * son obligatorios.</CardDescription>
        </CardHeader>
        <CardContent>
          <PersonBasicForm submitLabel="Guardar y continuar" onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}
