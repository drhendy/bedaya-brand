// طبقة البيانات المجردة — بداية براند
// كل قراءة وكتابة تمر من هنا، فلا صفحة ولا API route يعرف مصدر البيانات.
//
// - عند وجود NEXT_PUBLIC_SUPABASE_URL و SUPABASE_ANON_KEY:
//   القراءة والكتابة من جداول Supabase (projects, products, orders).
// - عند غيابهما: مخزن تجريبي مشترك داخل العملية (in-memory)
//   مزروع من lib/data — نفس أشكال البيانات المُرجعة تماماً.
// لا مفاتيح ولا روابط حقيقية مخترعة هنا.

import { PRODUCTS, PROJECTS, type Order, type Product, type Project } from "./data";
import { getSupabase, supabaseConfigured } from "./supabase";

export { supabaseConfigured };

export function getStoreMode(): "demo" | "supabase" {
  return supabaseConfigured() ? "supabase" : "demo";
}

// مخزن تجريبي مشترك داخل العملية — يُستخدم فقط عند غياب إعداد Supabase.
const db = {
  projects: [...PROJECTS] as Project[],
  products: [...PRODUCTS] as Product[],
  orders: [] as Order[],
};

// تحويل صف Supabase إلى نفس شكل lib/data.ts (اختيار الحقول المعروفة فقط).
function toProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id),
    name: String(row.name),
    owner: String(row.owner),
    category: String(row.category ?? "عام"),
    story: String(row.story ?? ""),
    why: String(row.why ?? ""),
    verified: Boolean(row.verified),
    university: row.university ? String(row.university) : undefined,
    beforeAfter: String(row.beforeAfter ?? ""),
    videoUrl: row.videoUrl ? String(row.videoUrl) : undefined,
    fundingGoal: Number(row.fundingGoal ?? 0),
    fundingRaised: Number(row.fundingRaised ?? 0),
  };
}

function toProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    projectId: String(row.projectId),
    name: String(row.name),
    type: row.type === "service" ? "service" : "product",
    retailPrice: Number(row.retailPrice ?? 0),
    wholesalePrice: Number(row.wholesalePrice ?? 0),
    minWholesaleQty: Number(row.minWholesaleQty ?? 1),
    description: String(row.description ?? ""),
  };
}

function toOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    productId: String(row.productId),
    buyerName: String(row.buyerName),
    qty: Number(row.qty ?? 1),
    kind: row.kind === "wholesale" ? "wholesale" : "retail",
    status: (["new", "preparing", "shipped", "delivered"].includes(String(row.status))
      ? String(row.status)
      : "new") as Order["status"],
    createdAt: String(row.createdAt ?? new Date().toISOString()),
  };
}

export const store = {
  async listProjects(): Promise<Project[]> {
    const sb = getSupabase();
    if (!sb) return [...db.projects];
    const { data, error } = await sb
      .from("projects")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw new Error(`Supabase: تعذّر قراءة المشروعات (${error.message})`);
    return (data as Record<string, unknown>[]).map(toProject);
  },

  async getProject(id: string): Promise<Project | undefined> {
    const sb = getSupabase();
    if (!sb) return db.projects.find((p) => p.id === id);
    const { data, error } = await sb.from("projects").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`Supabase: تعذّر قراءة المشروع (${error.message})`);
    return data ? toProject(data as Record<string, unknown>) : undefined;
  },

  async addProject(p: Project): Promise<Project> {
    const sb = getSupabase();
    if (!sb) {
      db.projects.push(p);
      return p;
    }
    const { data, error } = await sb
      .from("projects")
      .insert({
        id: p.id,
        name: p.name,
        owner: p.owner,
        category: p.category,
        story: p.story,
        why: p.why,
        verified: p.verified,
        university: p.university ?? null,
        beforeAfter: p.beforeAfter,
        videoUrl: p.videoUrl ?? null,
        fundingGoal: p.fundingGoal,
        fundingRaised: p.fundingRaised,
      })
      .select()
      .single();
    if (error) throw new Error(`Supabase: تعذّرت إضافة المشروع (${error.message})`);
    return toProject(data as Record<string, unknown>);
  },

  async listProducts(projectId?: string): Promise<Product[]> {
    const sb = getSupabase();
    if (!sb) {
      return projectId ? db.products.filter((p) => p.projectId === projectId) : [...db.products];
    }
    let q = sb.from("products").select("*").order("created_at", { ascending: true });
    if (projectId) q = q.eq("projectId", projectId);
    const { data, error } = await q;
    if (error) throw new Error(`Supabase: تعذّرت قراءة المنتجات (${error.message})`);
    return (data as Record<string, unknown>[]).map(toProduct);
  },

  async addProduct(p: Product): Promise<Product> {
    const sb = getSupabase();
    if (!sb) {
      db.products.push(p);
      return p;
    }
    const { data, error } = await sb
      .from("products")
      .insert({
        id: p.id,
        projectId: p.projectId,
        name: p.name,
        type: p.type,
        retailPrice: p.retailPrice,
        wholesalePrice: p.wholesalePrice,
        minWholesaleQty: p.minWholesaleQty,
        description: p.description,
      })
      .select()
      .single();
    if (error) throw new Error(`Supabase: تعذّرت إضافة المنتج (${error.message})`);
    return toProduct(data as Record<string, unknown>);
  },

  async listOrders(): Promise<Order[]> {
    const sb = getSupabase();
    if (!sb) return [...db.orders];
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .order("createdAt", { ascending: true });
    if (error) throw new Error(`Supabase: تعذّرت قراءة الطلبات (${error.message})`);
    return (data as Record<string, unknown>[]).map(toOrder);
  },

  async addOrder(o: Order): Promise<Order> {
    const sb = getSupabase();
    if (!sb) {
      db.orders.push(o);
      return o;
    }
    const { data, error } = await sb
      .from("orders")
      .insert({
        id: o.id,
        productId: o.productId,
        buyerName: o.buyerName,
        qty: o.qty,
        kind: o.kind,
        status: o.status,
        createdAt: o.createdAt,
      })
      .select()
      .single();
    if (error) throw new Error(`Supabase: تعذّرت إضافة الطلب (${error.message})`);
    return toOrder(data as Record<string, unknown>);
  },
};
