import Link from "next/link";
import { createProjectAction } from "../actions";
import { ProjectForm } from "../ProjectForm";

export const metadata = { title: "Nouvelle réalisation" };

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/realisations"
          className="text-xs text-white/40 transition-colors hover:text-white"
        >
          ← Réalisations
        </Link>
        <h1 className="mt-2 text-xl font-bold text-white">Nouvelle réalisation</h1>
      </div>
      <ProjectForm action={createProjectAction} />
    </div>
  );
}
