// بداية براند — البيانات التجريبية والأنواع
// هذه البيانات تجريبية للعرض فقط، وليست حقيقية.

export type Audience = "retail" | "wholesale" | "sponsor";

export interface Project {
  id: string;
  name: string;
  owner: string;
  /** معرّف حساب صاحب المشروع في Supabase Auth — يربط المشروع بصفحته الخاصة. */
  ownerId?: string;
  /** تليفون التواصل مع صاحب المشروع — اختياري، ويظهر فقط لو صاحبه وافق على عرضه. */
  phone?: string;
  category: string;
  story: string;
  why: string;
  verified: boolean;
  university?: string;
  beforeAfter: string;
  videoUrl?: string;
  fundingGoal: number;
  fundingRaised: number;
}

export interface Product {
  id: string;
  projectId: string;
  name: string;
  /** رابط صورة المنتج — اختياري، يظهر في بطاقة المنتج على طريقة المتاجر. */
  imageUrl?: string;
  /** معرّف حساب صاحب المنتج/الخدمة — يربطه بصفحته الخاصة. */
  ownerId?: string;
  type: "product" | "service";
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
  description: string;
}

export interface Order {
  id: string;
  /** كود الطلب الظاهر للعارض والمشتري — مثل BB-1042. */
  code?: string;
  productId: string;
  /** اسم المشتري الظاهر في صف الطلب — للمشتري الحقيقي يُحفظ في OrderContact
   *  ولا يراه العارض إلا بعد موافقة الإدارة على الإفصاح. */
  buyerName: string;
  /** تليفون المشتري — يصل لصاحب المنتج مع الطلب ليرد عليه. */
  buyerPhone?: string;
  /** نسبة عمولة المنصة على هذا الطلب — يحددها المشرف، والافتراضي 0 في فترة الإطلاق. */
  commissionRate?: number;
  /** حالة تحصيل العمولة: بانتظار التحصيل / تم التحصيل / معفاة. */
  commissionStatus?: "pending" | "collected" | "waived";
  /** ملاحظة المشتري مع الطلب. */
  note?: string;
  qty: number;
  kind: "retail" | "wholesale";
  status: "new" | "preparing" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

// بيانات المشتري الحقيقية — محفوظة في جدول منفصل لا يقرأه العارض
// إلا بعد موافقة الإدارة على طلب الإفصاح.
export interface OrderContact {
  orderId: string;
  buyerName: string;
  buyerPhone: string;
  address?: string;
}

// طلب العارض من الإدارة للإفصاح عن بيانات مشتري طلب معيّن.
export interface DisclosureRequest {
  id: string;
  orderId: string;
  sellerId: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

// نسبة العمولة الافتراضية — 0 في فترة الإطلاق حتى يقرر المشرف تفعيلها.
export const DEFAULT_COMMISSION_RATE = 0;

// تقييم المشتري للمنتج/العارض بعد استلام الطلب — تقييم واحد لكل طلب.
export interface Rating {
  id: string;
  orderId: string;
  productId: string;
  projectId: string;
  stars: number;
  comment?: string;
  buyerName?: string;
  createdAt: string;
}

// ملف حساب مسوّق مسجل — يُنشأ تلقائياً عند التسجيل (مشغّل handle_new_user)
// ويُحدَّث عند زيارة صاحبه لصفحته؛ يقرأه المشرف فقط من صفحة الإدارة.
export interface Profile {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  createdAt: string;
}

export const ORDER_STATUS_LABELS: Record<Order["status"], string> = {
  new: "طلب جديد",
  preparing: "تم القبول — قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

// مستوى العارض حسب عمليات البيع المكتملة عبر المنصة — سمعة لا تخرج معه برّه المنصة.
export function sellerLevel(completedSales: number): { label: string; badge: string } {
  if (completedSales >= 10) return { label: "بائع ذهبي", badge: "⭐ بائع ذهبي" };
  if (completedSales >= 3) return { label: "بائع موثّق", badge: "✓ بائع موثّق" };
  if (completedSales >= 1) return { label: "بائع نشط", badge: "بائع نشط" };
  return { label: "بائع جديد", badge: "بائع جديد" };
}

export const CURRENCIES = [
  { code: "EGP", label: "جنيه مصري", rate: 1 },
  { code: "USD", label: "دولار أمريكي", rate: 0.021 },
  { code: "EUR", label: "يورو", rate: 0.019 },
  { code: "SAR", label: "ريال سعودي", rate: 0.078 },
  { code: "AED", label: "درهم إماراتي", rate: 0.076 },
] as const;

export function convertPrice(egp: number, rate: number): string {
  return (egp * rate).toFixed(rate < 0.1 ? 2 : 0);
}

export const PROJECTS: Project[] = [
  { id: "p1", name: "فخار الوادي", owner: "أحمد سامي", category: "حرف يدوية", story: "بدأت بالطين في ورشة صغيرة في قريتي، والنهاردة بعمل أواني فخارية لكل بيت في مصر.", why: "عايز أحافظ على حرفة الفخار وأوصلها لكل العالم.", verified: true, beforeAfter: "من ورشة طين صغيرة إلى 200 طلب في الشهر.", fundingGoal: 50000, fundingRaised: 32000 },
  { id: "p2", name: "خياطة نور", owner: "نور محمد", category: "موضة وملابس", story: "بدأت بماكينة خياطة واحدة في أوضتي، وبقيت أعمل عبايات وملابس محجبات بتصاميم عصرية.", why: "كل بنت تستاهل تلبس حاجة معمولة بحب.", verified: true, university: "جامعة القاهرة", beforeAfter: "من ماكينة واحدة إلى فريق من 5 خياطات.", fundingGoal: 40000, fundingRaised: 15000 },
  { id: "p3", name: "عسل سيناء", owner: "محمود علي", category: "زراعة ومنتجات طبيعية", story: "مناحل عائلية في سيناء منذ 20 سنة، عسل طبيعي 100% من غير أي إضافات.", why: "عسل أصلي يوصل لكل بيت بسعر عادل للنحال.", verified: true, beforeAfter: "من بيع محلي إلى شحن لكل المحافظات.", fundingGoal: 60000, fundingRaised: 45000 },
  { id: "p4", name: "تصميم لمسة", owner: "سارة خالد", category: "خدمات رقمية", story: "مصممة جرافيك شابة، بعمل شعارات وهويات بصرية للمشروعات الصغيرة.", why: "كل مشروع صغير يستاهل هوية كبيرة.", verified: false, university: "جامعة حلوان", beforeAfter: "من أول عميل إلى 30 هوية تجارية.", fundingGoal: 20000, fundingRaised: 8000 },
  { id: "p5", name: "أكل بيتي سارة", owner: "سارة حسن", category: "أكل منزلي", story: "مطبخ بيتي بيعمل أكل صحي ووجبات جاهزة بمكونات طازة كل يوم.", why: "أكل البيت طعمه مختلف، وعايزة أوصله لكل موظف مشغول.", verified: true, beforeAfter: "من 10 وجبات في اليوم إلى 100 وجبة.", fundingGoal: 30000, fundingRaised: 12000 },
  { id: "p6", name: "كود شباب", owner: "عمر طارق", category: "مشروعات تخرج", story: "مشروع تخرج: تطبيق لإدارة المكتبات الصغيرة، اتطور لمنصة كاملة.", why: "التقنية لازم توصل للمشروعات الصغيرة مش للكبار بس.", verified: false, university: "جامعة عين شمس", beforeAfter: "من مشروع تخرج إلى منتج بيستخدمه 15 مكتبة.", fundingGoal: 80000, fundingRaised: 20000 },
];

export const PRODUCTS: Product[] = [
  { id: "pr1", projectId: "p1", name: "طقم أواني فخارية", type: "product", retailPrice: 450, wholesalePrice: 320, minWholesaleQty: 10, description: "طقم فخار يدوي من 6 قطع." },
  { id: "pr2", projectId: "p1", name: "مزهرية فخار مزخرفة", type: "product", retailPrice: 180, wholesalePrice: 120, minWholesaleQty: 12, description: "مزهرية فخارية برسوم يدوية." },
  { id: "pr3", projectId: "p2", name: "عباية مطرزة", type: "product", retailPrice: 850, wholesalePrice: 600, minWholesaleQty: 6, description: "عباية بتطريز يدوي مميز." },
  { id: "pr4", projectId: "p2", name: "تفصيل ملابس حسب الطلب", type: "service", retailPrice: 500, wholesalePrice: 400, minWholesaleQty: 5, description: "تفصيل عباية أو فستان حسب المقاس." },
  { id: "pr5", projectId: "p3", name: "عسل نحل طبيعي 1 كجم", type: "product", retailPrice: 320, wholesalePrice: 240, minWholesaleQty: 10, description: "عسل سدر طبيعي 100%." },
  { id: "pr6", projectId: "p3", name: "عسل بالمكسرات 500 جم", type: "product", retailPrice: 220, wholesalePrice: 160, minWholesaleQty: 12, description: "عسل طبيعي بالمكسرات." },
  { id: "pr7", projectId: "p4", name: "تصميم شعار وهوية", type: "service", retailPrice: 1500, wholesalePrice: 1200, minWholesaleQty: 3, description: "شعار + هوية بصرية كاملة." },
  { id: "pr8", projectId: "p4", name: "تصميم منشورات سوشيال", type: "service", retailPrice: 600, wholesalePrice: 450, minWholesaleQty: 5, description: "10 تصاميم لمنصات التواصل." },
  { id: "pr9", projectId: "p5", name: "وجبة صحية جاهزة", type: "product", retailPrice: 95, wholesalePrice: 70, minWholesaleQty: 20, description: "وجبة صحية متكاملة يومية." },
  { id: "pr10", projectId: "p5", name: "بوكس حلويات شرقية", type: "product", retailPrice: 280, wholesalePrice: 200, minWholesaleQty: 8, description: "تشكيلة حلويات شرقية للمناسبات." },
  { id: "pr11", projectId: "p6", name: "نظام إدارة مكتبة", type: "service", retailPrice: 3000, wholesalePrice: 2500, minWholesaleQty: 2, description: "نظام سحابي لإدارة المكتبات." },
  { id: "pr12", projectId: "p6", name: "تطبيق موبايل مخصص", type: "service", retailPrice: 8000, wholesalePrice: 6500, minWholesaleQty: 1, description: "تطوير تطبيق أندرويد وآيفون." },
];

// 210 فكرة مشروع عامة في 17 مجالاً — تحقق: 6 مجالات × 13 + 11 مجالاً × 12 = 210
export const PROJECT_IDEAS: Record<string, string[]> = {
  "حرف يدوية": ["فخار","خزف","نحت خشبي","تطريز","كروشيه","صناعة شموع","صابون طبيعي","جلود يدوية","إكسسوارات خرز","رسم على الزجاج","صناعة دمى","نسيج يدوي","خط عربي"],
  "أكل منزلي": ["مخبوزات","حلويات شرقية","أكل صحي","وجبات جاهزة","مخللات","عسل ومربى","بهارات","قهوة مختصة","عصائر طبيعية","كيك مناسبات","أكل نباتي","توابل","أجبان منزلية"],
  "موضة وملابس": ["ملابس محجبات","عبايات","ملابس أطفال","تيشرتات مطبوعة","شنط جلد","أحذية يدوية","إكسسوارات","مجوهرات فضة","تطريز ملابس","ملابس رياضية","فساتين سهرة","ملابس قطنية","ملابس شتوية"],
  "خدمات رقمية": ["تصميم جرافيك","برمجة مواقع","تطوير تطبيقات","إدارة سوشيال ميديا","مونتاج فيديو","كتابة محتوى","ترجمة","تصميم شعارات","تحسين محركات بحث","تسويق إلكتروني","تصميم واجهات","تحليل بيانات","إدارة متاجر إلكترونية"],
  "تعليم وتدريب": ["دروس خصوصية","كورسات لغة إنجليزية","تحفيظ قرآن","تدريب برمجة","كورسات تصوير","تعليم موسيقى","تدريب رياضي","كورسات طهي","تعليم خط","ورش حرفية","تدريب قيادة","كورسات محاسبة","كورسات لغة فرنسية"],
  "زراعة ومنتجات طبيعية": ["عسل نحل","زيوت طبيعية","أعشاب","خضار عضوي","نباتات زينة","تمور","زيت زيتون","منتجات ألبان","بيض بلدي","فواكه مجففة","شتلات","سماد عضوي","منتجات نحل"],
  "مشروعات تخرج": ["تطبيق موبايل","روبوت تعليمي","نظام إدارة مكتبة","منصة تعليمية","جهاز ذكي","مشروع طاقة شمسية","تطبيق صحة","نظام حجز","مشروع ذكاء اصطناعي","تصميم معماري","فيلم قصير","بحث علمي تطبيقي"],
  "تصوير وإعلام": ["تصوير منتجات","تصوير مناسبات","تصوير فوتوغرافي","صناعة فيديو","بودكاست","كتابة سيناريو","تصميم موشن جرافيك","إدارة قناة يوتيوب","صحافة رقمية","تصوير درون","تصوير طعام","بث مباشر"],
  "تجميل وعناية": ["منتجات عناية بالبشرة","مكياج","صالون منزلي","عناية بالشعر","عطور","حنة ونقش","أظافر","منتجات طبيعية للبشرة","سبا منزلي","تجميل عرائس","زيوت شعر","مستحضرات عشبية"],
  "ديكور ومنزل": ["ديكور منزلي","أثاث خشبي","ستائر","إضاءة يدوية","لوحات فنية","نباتات داخلية","سجاد يدوي","تحف","تنظيم منازل","تصميم داخلي","أواني فخارية","مرايا مزخرفة"],
  "خدمات منزلية": ["تنظيف منازل","صيانة كهرباء","سباكة","نجارة","دهانات","تنسيق حدائق","غسيل سجاد","نقل أثاث","إصلاح أجهزة","حدادة","تكييف وتبريد","عزل أسطح"],
  "رياضة وصحة": ["تدريب لياقة","يوغا","تغذية صحية","مكملات طبيعية","أدوات رياضية","تدريب كرة قدم","سباحة","علاج طبيعي","مساج","تأهيل رياضي","رقص","تمارين منزلية"],
  "أطفال ولعب": ["ألعاب خشبية","ملابس أطفال","قصص أطفال","ألعاب تعليمية","حضانة منزلية","حفلات أطفال","ديكور غرف أطفال","وجبات أطفال","كتب تلوين","دمى قماش","ألعاب ذكاء","مستلزمات مواليد"],
  "إلكترونيات وتقنية": ["إصلاح موبايلات","إكسسوارات موبايل","تجميع كمبيوتر","برمجة أردوينو","طابعات ثلاثية الأبعاد","أجهزة ذكية منزلية","كاميرات مراقبة","صوتيات","ساعات ذكية","شواحن","قطع غيار","دورات صيانة"],
  "سياحة وترفيه": ["رحلات يومية","جولات سياحية","تنظيم رحلات","مخيمات","تصوير رحلات","إرشاد سياحي","أنشطة بحرية","تسلق","ركوب خيل","سفاري","فعاليات","حفلات"],
  "حيوانات أليفة": ["طعام حيوانات","إكسسوارات حيوانات","تدريب كلاب","رعاية قطط","عيادة بيطرية منزلية","استضافة حيوانات","ألعاب حيوانات","ملابس حيوانات","حلاقة حيوانات","أدوية بيطرية","أقفاص","تربية طيور"],
  "خدمات أعمال": ["محاسبة","استشارات قانونية","دراسات جدوى","إدارة مشروعات","سكرتارية","طباعة وتصوير","ترجمة قانونية","تسويق عقاري","إدارة مخازن","خدمة عملاء","تدريب موظفين","تصميم هويات تجارية"],
};

export const PROJECT_IDEAS_COUNT = Object.values(PROJECT_IDEAS).reduce((n, a) => n + a.length, 0);

export const MENTORS = [
  { id: "m1", name: "د. أحمد حسن", field: "إدارة أعمال", price: 0, free: true },
  { id: "m2", name: "م. سارة علي", field: "تسويق إلكتروني", price: 100, free: false },
  { id: "m3", name: "أ. محمد إبراهيم", field: "حرف يدوية", price: 50, free: false },
  { id: "m4", name: "د. ليلى أحمد", field: "تمويل مشروعات", price: 0, free: true },
];

export const SPONSORSHIPS = [
  { id: "s1", projectId: "p1", company: "شركة النيل للتجارة", level: "ذهبي" },
  { id: "s2", projectId: "p3", company: "مؤسسة الخير", level: "فضي" },
  { id: "s3", projectId: "p2", company: "بنك الشباب", level: "برونزي" },
  { id: "s4", projectId: "p6", company: "شركة تك مصر", level: "ذهبي" },
];

export const LIVE_SESSIONS = [
  { id: "l1", projectId: "p1", title: "لايف: صناعة الفخار من البداية", date: "السبت 7 مساءً" },
  { id: "l2", projectId: "p2", title: "لايف: أحدث تشكيلة عبايات", date: "الأحد 8 مساءً" },
  { id: "l3", projectId: "p5", title: "لايف: وصفة اليوم من مطبخي", date: "الثلاثاء 6 مساءً" },
];
