import { PersonsTable } from "@/components/persons/PersonsTable";

export const metadata = {
  title: "Personas · Face Search Pro",
};

export default function PersonsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Personas registradas</h1>
        <p className="text-sm text-muted-foreground">
          Administra las personas registradas en el sistema: datos básicos, fotografías, firma,
          teléfonos, educación y relaciones familiares.
        </p>
      </div>
      <PersonsTable />
    </div>
  );
}
