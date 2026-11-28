import { NextResponse } from "next/server";
import { store, getStoreMode } from "@/lib/store";
import type { Project } from "@/lib/data";

export async function GET() {
  return NextResponse.json({ mode: getStoreMode(), projects: await store.listProjects() });
}

export async function POST(req: Request) {
  const body = await req.json();
  if (!body.name || !body.owner) {
    return NextResponse.json({ error: "name and owner are required" }, { status: 400 });
  }
  const project: Project = {
    id: `p${Date.now()}`,
    name: String(body.name),
    owner: String(body.owner),
    category: String(body.category || "عام"),
    story: String(body.story || ""),
    why: String(body.why || ""),
    verified: false,
    university: body.university ? String(body.university) : undefined,
    beforeAfter: String(body.beforeAfter || ""),
    fundingGoal: Number(body.fundingGoal || 0),
    fundingRaised: 0,
  };
  await store.addProject(project);
  return NextResponse.json({ mode: getStoreMode(), project }, { status: 201 });
}
