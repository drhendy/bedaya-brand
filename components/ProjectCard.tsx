import Link from "next/link";
import type { Project } from "@/lib/data";

export default function ProjectCard({ project }: { project: Project }) {
  const pct = project.fundingGoal > 0 ? Math.min(100, Math.round((project.fundingRaised / project.fundingGoal) * 100)) : 0;
  return (
    <article className="border rounded-xl p-4 shadow-sm bg-white">
      <h3 className="font-bold text-lg">{project.name}</h3>
      <p className="text-sm text-gray-600">{project.owner} — {project.category}</p>
      {project.verified && <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-2">✓ مشروع موثّق</span>}
      <p className="text-sm mt-2">{project.story}</p>
      <p className="text-sm mt-2 text-gray-600">التمويل: {project.fundingRaised} / {project.fundingGoal} جنيه ({pct}%)</p>
      <div className="bg-gray-200 h-2 rounded mt-1"><div className="bg-brand-green h-2 rounded" style={{ width: `${pct}%` }} /></div>
      <Link href={`/projects/${project.id}`} className="inline-block mt-3 bg-brand-green text-white px-4 py-2 rounded">شوف قصة المشروع</Link>
    </article>
  );
}
