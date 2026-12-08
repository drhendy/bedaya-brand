// طبقة البيانات المجردة — بداية براند
// كل قراءة وكتابة تمر من هنا، فلا صفحة ولا API route يعرف مصدر البيانات.
//
// - عند وجود NEXT_PUBLIC_SUPABASE_URL و SUPABASE_ANON_KEY:
//   القراءة والكتابة من جداول Supabase (projects, products, orders).
// - عند غيابهما: مخزن تجريبي مشترك داخل العملية (in-memory)
//   مزروع من lib/data — نفس أشكال البيانات المُرجعة تماماً.
// لا مفاتيح ولا روابط حقيقية مخترعة هنا.

import { PRODUCTS, PROJECTS, type DisclosureRequest, type Order, type OrderContact, type Product, type Profile, type Project, type Rating } from "./data";
import { getSupabase, supabaseConfigured } from "./supabase";
import type { SupabaseClient } from "@supabase/supabase-js";

export { supabaseConfigured };

export function getStoreMode(): "demo" | "supabase" {
  return supabaseConfigured() ? "supabase" : "demo";
}

// مخزن تجريبي مشترك داخل العملية — يُستخدم فقط عند غياب إعداد Supabase.
const db = {
  projects: [...PROJECTS] as Project[],
  products: [...PRODUCTS] as Product[],
  orders: [] as Order[],
  ratings: [] as Rating[],
  contacts: [] as OrderContact[],
  disclosures: [] as DisclosureRequest[],
};

// تحويل صف Supabase إلى نفس شكل lib/data.ts (اختيار الحقول المعروفة فقط).
function toProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id),
    name: String(row.name),
    owner: String(row.owner),
    ownerId: row.owner_id ? String(row.owner_id) : undefined,
    phone: row.phone ? String(row.phone) : undefined,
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
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    ownerId: row.owner_id ? String(row.owner_id) : undefined,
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
    code: row.code ? String(row.code) : undefined,
    productId: String(row.productId),
    commissionRate: row.commission_rate != null ? Number(row.commission_rate) : undefined,
    commissionStatus: (["pending", "collected", "waived"].includes(String(row.commission_status))
      ? String(row.commission_status)
      : "pending") as Order["commissionStatus"],
    buyerName: String(row.buyerName),
    buyerPhone: row.buyer_phone ? String(row.buyer_phone) : undefined,
    note: row.note ? String(row.note) : undefined,
    qty: Number(row.qty ?? 1),
    kind: row.kind === "wholesale" ? "wholesale" : "retail",
    status: (["new", "preparing", "shipped", "delivered", "cancelled"].includes(String(row.status))
      ? String(row.status)
      : "new") as Order["status"],
    createdAt: String(row.createdAt ?? new Date().toISOString()),
  };
}

// جدول التقييمات قد لا يكون موجوداً بعد (قبل تشغيل migration_orders_ratings.sql)
// فتُرجع القراءة قائمة فارغة بدلاً من كسر الصفحة.
function isMissingTableError(error: { code?: string; message?: string }): boolean {
  const text = `${error.code ?? ""} ${error.message ?? ""}`;
  return text.includes("PGRST205") || text.includes("42P01") || text.includes("does not exist") || text.includes("Could not find the table");
}

function toDisclosure(row: Record<string, unknown>): DisclosureRequest {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    sellerId: String(row.seller_id),
    status: (["pending", "approved", "rejected"].includes(String(row.status)) ? String(row.status) : "pending") as DisclosureRequest["status"],
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

async function tableExists(sb: SupabaseClient, table: string): Promise<boolean> {
  const { error } = await sb.from(table).select("*").limit(1);
  if (!error) return true;
  return !isMissingTableError(error);
}

function toProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    email: String(row.email ?? ""),
    displayName: String(row.display_name ?? ""),
    phone: row.phone ? String(row.phone) : undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function toRating(row: Record<string, unknown>): Rating {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    productId: String(row.product_id),
    projectId: String(row.project_id),
    stars: Number(row.stars ?? 0),
    comment: row.comment ? String(row.comment) : undefined,
    buyerName: row.buyer_name ? String(row.buyer_name) : undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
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

  async addProject(p: Project, authedSb?: SupabaseClient): Promise<Project> {
    const sb = authedSb ?? getSupabase();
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
        owner_id: p.ownerId ?? null,
        phone: p.phone ?? null,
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

  async addProduct(p: Product, authedSb?: SupabaseClient): Promise<Product> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      db.products.push(p);
      return p;
    }
    const row: Record<string, unknown> = {
      id: p.id,
      projectId: p.projectId,
      name: p.name,
      owner_id: p.ownerId ?? null,
      type: p.type,
      retailPrice: p.retailPrice,
      wholesalePrice: p.wholesalePrice,
      minWholesaleQty: p.minWholesaleQty,
      description: p.description,
    };
    if (p.imageUrl) row.image_url = p.imageUrl;
    let res = await sb.from("products").insert(row).select().single();
    if (res.error && p.imageUrl && String(res.error.message).includes("image_url")) {
      // عمود الصورة غير موجود بعد (قبل تشغيل ترحيل الطلبات الوسيطة) — أعد المحاولة من دونه.
      delete row.image_url;
      res = await sb.from("products").insert(row).select().single();
    }
    if (res.error) throw new Error(`Supabase: تعذّرت إضافة المنتج (${res.error.message})`);
    return toProduct(res.data as Record<string, unknown>);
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

  // إنشاء الطلب بنموذج الوساطة: صف الطلب نفسه لا يحمل بيانات المشتري
  // الحقيقية — هي في جدول order_contacts الذي لا يقرأه العارض إلا بعد
  // موافقة الإدارة. قبل تشغيل الترحيل يُحفظ الطلب بالطريقة القديمة.
  async addOrder(o: Order, contact?: OrderContact): Promise<Order> {
    const sb = getSupabase();
    if (!sb) {
      // في الوضع التجريبي أيضاً: صف الطلب مقنّع، والبيانات الحقيقية في جهات الاتصال فقط.
      const maskedOrder = contact ? { ...o, buyerName: "مشتري عبر المنصة", buyerPhone: undefined } : o;
      db.orders.push(maskedOrder);
      if (contact) db.contacts.push(contact);
      return maskedOrder;
    }
    const contactsExist = await tableExists(sb, "order_contacts");
    const masked = contactsExist && contact;
    const orderRow: Record<string, unknown> = {
      id: o.id,
      code: o.code ?? null,
      productId: o.productId,
      buyerName: masked ? "مشتري عبر المنصة" : o.buyerName,
      buyer_phone: masked ? null : (o.buyerPhone ?? null),
      note: o.note ?? null,
      qty: o.qty,
      kind: o.kind,
      status: o.status,
      commission_rate: o.commissionRate ?? 0,
      commission_status: o.commissionStatus ?? "pending",
      createdAt: o.createdAt,
    };
    let res = await sb.from("orders").insert(orderRow).select().single();
    if (res.error && /code|commission_rate|commission_status/.test(res.error.message)) {
      // أعمدة الكود والعمولة غير موجودة بعد (قبل تشغيل الترحيل) — أعد المحاولة من دونها.
      delete orderRow.code;
      delete orderRow.commission_rate;
      delete orderRow.commission_status;
      res = await sb.from("orders").insert(orderRow).select().single();
    }
    const { data, error } = res;
    if (error) throw new Error(`Supabase: تعذّرت إضافة الطلب (${error.message})`);
    if (masked && contact) {
      const { error: cErr } = await sb.from("order_contacts").insert({
        order_id: o.id,
        buyer_name: contact.buyerName,
        buyer_phone: contact.buyerPhone,
        address: contact.address ?? null,
      });
      if (cErr) throw new Error(`Supabase: تعذّر حفظ بيانات المشتري (${cErr.message})`);
    }
    return toOrder(data as Record<string, unknown>);
  },

  // بيانات المشتري الحقيقية لطلب — تُرجعها RLS للمشرف فقط،
  // أو للعارض بعد موافقة الإدارة على الإفصاح.
  async getOrderContact(orderId: string, authedSb?: SupabaseClient): Promise<OrderContact | undefined> {
    const sb = authedSb ?? getSupabase();
    if (!sb) return db.contacts.find((c) => c.orderId === orderId);
    const { data, error } = await sb.from("order_contacts").select("*").eq("order_id", orderId).maybeSingle();
    if (error) {
      if (isMissingTableError(error)) return undefined;
      throw new Error(`Supabase: تعذّرت قراءة بيانات المشتري (${error.message})`);
    }
    if (!data) return undefined;
    const row = data as Record<string, unknown>;
    return {
      orderId: String(row.order_id),
      buyerName: String(row.buyer_name),
      buyerPhone: String(row.buyer_phone),
      address: row.address ? String(row.address) : undefined,
    };
  },

  async addDisclosureRequest(r: DisclosureRequest, authedSb?: SupabaseClient): Promise<DisclosureRequest> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      db.disclosures.push(r);
      return r;
    }
    const { data, error } = await sb
      .from("disclosure_requests")
      .insert({ id: r.id, order_id: r.orderId, seller_id: r.sellerId, status: r.status })
      .select()
      .single();
    if (error) throw new Error(`Supabase: تعذّر إرسال طلب الإفصاح (${error.message})`);
    return toDisclosure(data as Record<string, unknown>);
  },

  async listDisclosureRequestsByOrder(orderId: string, authedSb?: SupabaseClient): Promise<DisclosureRequest[]> {
    const sb = authedSb ?? getSupabase();
    if (!sb) return db.disclosures.filter((d) => d.orderId === orderId);
    const { data, error } = await sb.from("disclosure_requests").select("*").eq("order_id", orderId);
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة طلبات الإفصاح (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toDisclosure);
  },

  async listDisclosureRequestsBySeller(sellerId: string, authedSb?: SupabaseClient): Promise<DisclosureRequest[]> {
    const sb = authedSb ?? getSupabase();
    if (!sb) return db.disclosures.filter((d) => d.sellerId === sellerId);
    const { data, error } = await sb.from("disclosure_requests").select("*").eq("seller_id", sellerId);
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة طلبات الإفصاح (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toDisclosure);
  },

  async listAllDisclosureRequests(authedSb?: SupabaseClient): Promise<DisclosureRequest[]> {
    const sb = authedSb ?? getSupabase();
    if (!sb) return [...db.disclosures];
    const { data, error } = await sb.from("disclosure_requests").select("*").order("created_at", { ascending: false });
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة طلبات الإفصاح (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toDisclosure);
  },

  async updateDisclosureRequest(id: string, status: DisclosureRequest["status"], authedSb?: SupabaseClient): Promise<void> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      const d = db.disclosures.find((x) => x.id === id);
      if (d) d.status = status;
      return;
    }
    const { error } = await sb.from("disclosure_requests").update({ status }).eq("id", id);
    if (error) throw new Error(`Supabase: تعذّر تحديث طلب الإفصاح (${error.message})`);
  },

  async updateOrderCommission(id: string, rate: number, status: NonNullable<Order["commissionStatus"]>, authedSb?: SupabaseClient): Promise<void> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      const o = db.orders.find((x) => x.id === id);
      if (o) { o.commissionRate = rate; o.commissionStatus = status; }
      return;
    }
    const { error } = await sb.from("orders").update({ commission_rate: rate, commission_status: status }).eq("id", id);
    if (error) throw new Error(`Supabase: تعذّر تحديث العمولة (${error.message})`);
  },

  async listRatingsByProduct(productId: string): Promise<Rating[]> {
    const sb = getSupabase();
    if (!sb) return db.ratings.filter((r) => r.productId === productId);
    const { data, error } = await sb.from("ratings").select("*").eq("product_id", productId);
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة التقييمات (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toRating);
  },

  async getRatingSummaryByProduct(productId: string): Promise<{ avg: number; count: number }> {
    const ratings = await this.listRatingsByProduct(productId);
    if (ratings.length === 0) return { avg: 0, count: 0 };
    const avg = ratings.reduce((n, r) => n + r.stars, 0) / ratings.length;
    return { avg: Math.round(avg * 10) / 10, count: ratings.length };
  },
  async listProjectsByOwner(ownerId: string): Promise<Project[]> {
    const all = await this.listProjects();
    return all.filter((p) => p.ownerId === ownerId);
  },

  async listProductsByOwner(ownerId: string): Promise<Product[]> {
    const all = await this.listProducts();
    return all.filter((p) => p.ownerId === ownerId);
  },

  // حسابات المسوقين المسجلة — تُقرأ من جدول profiles.
  // قبل تشغيل migration_profiles.sql قد يكون الجدول بلا صفوف
  // (أو بلا عمود phone) فتُرجع قائمة فارغة بدلاً من كسر الصفحة.
  async listProfiles(): Promise<Profile[]> {
    const sb = getSupabase();
    if (!sb) return [];
    const { data, error } = await sb.from("profiles").select("*").order("created_at", { ascending: false });
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة الحسابات (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toProfile);
  },

  /** حذف مشروع — يتم بعميل المستخدم المصدّق، وسياسات RLS تسمح به
   *  لصاحب المشروع أو للمشرف فقط. */
  async deleteProject(id: string, authedSb?: SupabaseClient): Promise<void> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      db.projects = db.projects.filter((p) => p.id !== id);
      db.products = db.products.filter((p) => p.projectId !== id);
      return;
    }
    const { error } = await sb.from("projects").delete().eq("id", id);
    if (error) throw new Error(`Supabase: تعذّر حذف المشروع (${error.message})`);
  },

  async deleteProduct(id: string, authedSb?: SupabaseClient): Promise<void> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      db.products = db.products.filter((p) => p.id !== id);
      return;
    }
    const { error } = await sb.from("products").delete().eq("id", id);
    if (error) throw new Error(`Supabase: تعذّر حذف المنتج (${error.message})`);
  },

  async getOrder(id: string): Promise<Order | undefined> {
    const all = await this.listOrders();
    return all.find((o) => o.id === id);
  },

  /** تحديث حالة الطلب — بعميل البائع المصدّق، وسياسات RLS تسمح بها
   *  لصاحب المنتج أو للمشرف فقط (انظر supabase/migration_orders_ratings.sql). */
  async updateOrderStatus(id: string, status: Order["status"], authedSb?: SupabaseClient): Promise<void> {
    const sb = authedSb ?? getSupabase();
    if (!sb) {
      const o = db.orders.find((x) => x.id === id);
      if (o) o.status = status;
      return;
    }
    const { error } = await sb.from("orders").update({ status }).eq("id", id);
    if (error) throw new Error(`Supabase: تعذّر تحديث حالة الطلب (${error.message})`);
  },

  async addRating(r: Rating): Promise<Rating> {
    const sb = getSupabase();
    if (!sb) {
      db.ratings.push(r);
      return r;
    }
    const { data, error } = await sb
      .from("ratings")
      .insert({
        id: r.id,
        order_id: r.orderId,
        product_id: r.productId,
        project_id: r.projectId,
        stars: r.stars,
        comment: r.comment ?? null,
        buyer_name: r.buyerName ?? null,
      })
      .select()
      .single();
    if (error) throw new Error(`Supabase: تعذّر حفظ التقييم (${error.message})`);
    return toRating(data as Record<string, unknown>);
  },

  async listRatingsByOrder(orderId: string): Promise<Rating[]> {
    const sb = getSupabase();
    if (!sb) return db.ratings.filter((r) => r.orderId === orderId);
    const { data, error } = await sb.from("ratings").select("*").eq("order_id", orderId);
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة التقييمات (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toRating);
  },

  async listRatingsByProject(projectId: string): Promise<Rating[]> {
    const sb = getSupabase();
    if (!sb) return db.ratings.filter((r) => r.projectId === projectId);
    const { data, error } = await sb
      .from("ratings")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingTableError(error)) return [];
      throw new Error(`Supabase: تعذّرت قراءة التقييمات (${error.message})`);
    }
    return (data as Record<string, unknown>[]).map(toRating);
  },

  async getRatingSummary(projectId: string): Promise<{ avg: number; count: number }> {
    const ratings = await this.listRatingsByProject(projectId);
    if (ratings.length === 0) return { avg: 0, count: 0 };
    const avg = ratings.reduce((n, r) => n + r.stars, 0) / ratings.length;
    return { avg: Math.round(avg * 10) / 10, count: ratings.length };
  },

};
