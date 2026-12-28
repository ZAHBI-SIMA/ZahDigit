import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/db/projects";
import { updateProjectAction } from "../actions";
import { ProjectForm } from "../ProjectForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Modifier une réalisation" };

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numero = Number.parseInt(id, 10);
  if (!Number.isFinite(numero)) notFound();

  const projet = await getProjectById(numero);
  if (!projet) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/realisations"
          className="text-xs text-white/40 transition-colors hover:text-white"
        >
          ← Réalisations
        </Link>
        <h1 className="mt-2 text-xl font-bold text-white">{projet.name}</h1>
      </div>
      <ProjectForm action={updateProjectAction} projet={projet} />
    </div>
  );
}
