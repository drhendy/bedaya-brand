// طبقة البيانات المجردة — بداية براند
// الفكرة: كل قراءة وكتابة تمر من هنا، فتوصيل قاعدة بيانات حقيقية لاحقاً
// لا يغيّر أي صفحة أو API route.
//
// الوضع الحالي: مخزن تجريبي مشترك داخل العملية (in-memory) مزروع من lib/data.
// الوضع الحقيقي: ضع NEXT_PUBLIC_SUPABASE_URL و SUPABASE_ANON_KEY في .env
// أو في إعدادات Vercel، ثم بدّل دوال هذا الملف لتقرأ من جداول Supabase
// (projects, products, orders) بنفس الأشكال المعرّفة في lib/data —
// لا مفاتيح ولا روابط حقيقية مخترعة هنا.

import { PRODUCTS, PROJECTS, type Order, type Product, type Project } from "./data";

export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}

export function getStoreMode(): "demo" | "supabase" {
  return supabaseConfigured() ? "supabase" : "demo";
}

// مخزن مشترك داخل العملية — كل الـ API routes تقرأ وتكتب هنا،
// فالبيانات التي يضيفها بائع تظهر لكل المستفيدين في نفس النشر.
const db = {
  projects: [...PROJECTS] as Project[],
  products: [...PRODUCTS] as Product[],
  orders: [] as Order[],
};

export const store = {
  listProjects(): Project[] {
    return db.projects;
  },
  getProject(id: string): Project | undefined {
    return db.projects.find((p) => p.id === id);
  },
  addProject(p: Project): Project {
    db.projects.push(p);
    return p;
  },
  listProducts(projectId?: string): Product[] {
    return projectId ? db.products.filter((p) => p.projectId === projectId) : db.products;
  },
  addProduct(p: Product): Product {
    db.products.push(p);
    return p;
  },
  listOrders(): Order[] {
    return db.orders;
  },
  addOrder(o: Order): Order {
    db.orders.push(o);
    return o;
  },
};
