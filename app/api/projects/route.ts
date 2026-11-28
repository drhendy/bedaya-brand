import { NextResponse } from "next/server";
import { store, getStoreMode } from "@/lib/store";
import { getAuthServerClient, getCurrentUser } from "@/lib/auth";
import type { Project } from "@/lib/data";

export async function GET() {
  return NextResponse.json({ mode: getStoreMode(), projects: await store.listProjects() });
}

export async function POST(req: Request) {
  // النشر يتطلب حساباً مسجّلاً — المشروع يُربط بحساب صاحبه.
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "login required" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.name || !body.owner) {
    return NextResponse.json({ error: "name and owner are required" }, { status: 400 });
  }
  const project: Project = {
    id: `p${Date.now()}`,
    name: String(body.name),
    owner: String(body.owner),
    ownerId: user.id,
    // رقم النشر إن وُجد، وإلا رقم تليفون الحساب المسجّل عند إنشاء الحساب.
    phone: body.phone ? String(body.phone) : (user.user_metadata?.phone ? String(user.user_metadata.phone) : undefined),
    category: String(body.category || "عام"),
    story: String(body.story || ""),
    why: String(body.why || ""),
    verified: false,
    university: body.university ? String(body.university) : undefined,
    beforeAfter: String(body.beforeAfter || ""),
    fundingGoal: Number(body.fundingGoal || 0),
    fundingRaised: 0,
  };
  const sb = getAuthServerClient();
  await store.addProject(project, sb ?? undefined);
  return NextResponse.json({ mode: getStoreMode(), project }, { status: 201 });
}
