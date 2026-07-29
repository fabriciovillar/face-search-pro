import Link from "next/link";
import { Users } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r bg-muted/30 p-4 md:flex">
        <div className="mb-6 px-2">
          <h1 className="text-lg font-bold tracking-tight">Face Search Pro</h1>
          <p className="text-xs text-muted-foreground">Panel de Administración</p>
        </div>
        <nav className="flex flex-col gap-1">
          <Link
            href="/admin/persons"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            <Users className="h-4 w-4" />
            Personas
          </Link>
        </nav>
      </aside>
      <main className="flex-1 bg-background">
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</div>
      </main>
    </div>
  );
}
