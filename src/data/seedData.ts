import { Article, Product, SiteSettings } from '../types';

export const HERO_BACKDROP_IMAGE = '/bg.jpg';
export const DEFAULT_ENGINEER_PORTRAIT = '/islam.jpg';

// صور زراعية حقيقية عالية الوضوح ومخصصة لكل منتج
export const IMG_UREA_BAG =
  'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=900&q=85';
export const IMG_POTASSIUM =
  'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=900&q=85';
export const IMG_HUMIC =
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=85';
export const IMG_INSECTICIDE =
  'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=900&q=85';
export const IMG_FUNGICIDE =
  'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=900&q=85';
export const IMG_NPK_20 =
  'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=900&q=85';
export const IMG_IRON_CHELATE =
  'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=900&q=85';
export const IMG_TOMATO_SEEDS =
  'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=85';
export const IMG_DRIP_IRRIGATION =
  'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=900&q=85';
export const LIBRARY_FIELD_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=85';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  engineerNameAr: 'م. إسلام وحيد',
  engineerNameEn: 'ISLAM',
  titleAr: 'مهندس زراعي استشاري',
  titleEn: 'Agricultural Engineer',
  bioAr:
    'مهندس زراعي متخصص في وقاية النباتات، برامج التسميد الدقيقة، وإدارة المزارع والصوب المحمية. أقدّم حلولًا ميدانية مبنية على التشخيص العلمي وتوريد مستلزمات زراعية معتمدة ومسجلة رسميًا لضمان أعلى إنتاجية وجودة للمحاصيل.',
  bioEn:
    'Agricultural Engineer specializing in crop protection, precision fertigation programs, and commercial greenhouse management. Delivering science-backed field diagnostics and officially registered agro-inputs for sustainable farm yield.',
  portraitUrl: '/islam.jpg',
  whatsappNumber: '201102655375',
  phone: '+20 110 265 5375',
  email: 'comfanta74@gmail.com',
  locationAr: 'جمهورية مصر العربية — البحيرة، الدلتا والمزارع الصحراوية',
  locationEn: 'Egypt — Beheira, Nile Delta & Desert Reclamation Farms',
  licenseNumber: 'REG-AG-4821',
  yearsExperience: 12,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_urea_46',
    nameAr: 'سماد يوريا 46% نيتروجين (مخصوص)',
    nameEn: 'Urea 46% Nitrogen Granular Fertilizer',
    category: 'fertilizer',
    activeIngredientAr: 'نيتروجين أميدي 46% سريع الذوبان',
    activeIngredientEn: '46% Amide Nitrogen (Prilled/Granular)',
    manufacturer: 'أبو قير للأسمدة (Abu Qir)',
    packSizes: ['50 كجم (شيكارة)'],
    unit: 'شيكارة',
    price: 950,
    stockQty: 120,
    minStockAlert: 20,
    batchNumber: 'UR-2026-901',
    expiryDate: '2029-12-31',
    registrationNumber: 'تسجيل أسمدة رقم 1104',
    targetCrops: ['القمح', 'الذرة', 'الأرز', 'البطاطس', 'الموالح'],
    targetPests: ['نقص النيتروجين', 'ضعف المجموع الخضري والتفريع'],
    dosageAr: '100 – 150 كجم للفدان مقسمة على دفعات حسب عمر المحصول وطبيعة التربة.',
    dosageEn: '100–150 kg/Feddan split across vegetative growth stages.',
    safetyWarningAr:
      'يُحفظ في مخزن جاف بعيدًا عن الرطوبة والحرارة المباشرة. يُراعى الري المباشر بعد النثر لتقليل الفقد بالتطاير.',
    safetyWarningEn:
      'Store in a cool, dry place away from moisture. Irrigate promptly after broadcasting to prevent volatilization.',
    phiDays: 0,
    imageUrl: IMG_UREA_BAG,
    isActive: true,
  },
  {
    id: 'prod_potassium_sulfate',
    nameAr: 'سلفات بوتاسيوم ذواب 0-0-50 + 18% كبريت',
    nameEn: 'Soluble Potassium Sulfate SOP 0-0-50 + 18% S',
    category: 'fertilizer',
    activeIngredientAr: 'أكسيد بوتاسيوم 50% + كبريت 18% خالي من الكلور',
    activeIngredientEn: '50% K2O + 18% Sulfur (Chloride-Free)',
    manufacturer: 'Tessenderlo Kerley',
    packSizes: ['25 كجم'],
    unit: 'شيكارة',
    price: 1180,
    stockQty: 65,
    minStockAlert: 10,
    batchNumber: 'SOP-2026-412',
    expiryDate: '2029-06-30',
    registrationNumber: 'تسجيل أسمدة رقم 3320',
    targetCrops: ['البطاطس', 'الطماطم', 'العنب', 'الموالح', 'الفراولة'],
    targetPests: ['صغر حجم الثمار والدرنات', 'ضعف التحجيم والتلوين'],
    dosageAr: '3 – 5 كجم / فدان عبر شبكة التنقيط خلال مرحلة التحجيم وصب الدرنات والثمار.',
    dosageEn: '3–5 kg/Feddan via drip irrigation during fruit bulking and tuber enlargement.',
    safetyWarningAr:
      'لا يُخلط مع نترات الكالسيوم في نفس السمادة لتجنب ترسيب كبريتات الكالسيوم.',
    safetyWarningEn:
      'Do not tank-mix with Calcium Nitrate to prevent calcium sulfate precipitation.',
    phiDays: 0,
    imageUrl: IMG_POTASSIUM,
    isActive: true,
  },
  {
    id: 'prod_humic_fulvic',
    nameAr: 'هيوميك + فولفيك أسيد 85% (محسن تربة وجذور)',
    nameEn: 'Humic & Fulvic Acid 85% Soluble Flakes',
    category: 'micronutrient',
    activeIngredientAr: 'هيومات البوتاسيوم 70% + فولفيك أسيد 15%',
    activeIngredientEn: 'Potassium Humate 70% + Fulvic Acid 15%',
    manufacturer: 'Humintech Germany',
    packSizes: ['1 كجم', '5 كجم', '25 كجم'],
    unit: 'عبوة / شيكارة',
    price: 360,
    stockQty: 55,
    minStockAlert: 10,
    batchNumber: 'HM-2026-205',
    expiryDate: '2029-08-15',
    registrationNumber: 'تسجيل مخصبات رقم 2980',
    targetCrops: ['جميع المحاصيل الحقلية', 'الخضر', 'أشجار الفاكهة'],
    targetPests: ['ملوحة التربة', 'ضعف انتشار الجذور', 'صعوبة امتصاص العناصر'],
    dosageAr: '1 – 2 كجم / فدان حقنًا مع مياه الري كل 15 يومًا لتنشيط الشعيرات الجذرية.',
    dosageEn: '1–2 kg/Feddan via fertigation every 15 days to stimulate root hair development.',
    safetyWarningAr:
      'يُذاب جيدًا في وعاء خارجي قبل إضافته إلى خزان التسميد الرئيسي.',
    safetyWarningEn:
      'Pre-dissolve thoroughly in water before adding to the main fertigation tank.',
    phiDays: 0,
    imageUrl: IMG_HUMIC,
    isActive: true,
  },
  {
    id: 'prod_emamectin_5',
    nameAr: 'إيماميكتين بنزوات 5% SG (مبيد حشري)',
    nameEn: 'Emamectin Benzoate 5% SG Insecticide',
    category: 'insecticide',
    activeIngredientAr: 'إيماميكتين بنزوات 5%',
    activeIngredientEn: 'Emamectin Benzoate 5%',
    manufacturer: 'Syngenta Agro',
    packSizes: ['100 جم', '250 جم', '1 كجم'],
    unit: 'عبوة',
    price: 420,
    stockQty: 48,
    minStockAlert: 10,
    batchNumber: 'EM-2026-041',
    expiryDate: '2028-06-30',
    registrationNumber: 'وزارة الزراعة رقم 2145',
    targetCrops: ['الطماطم', 'البطاطس', 'العنب', 'الفلفل', 'الذرة'],
    targetPests: ['دودة ثمار الطماطم (توتا أبسولوتا)', 'دودة ورق القطن', 'دودة الحشد'],
    dosageAr: '60 – 80 جم لكل 100 لتر ماء رشًا على المجموع الخضري عند بداية الإصابة.',
    dosageEn: '60–80g per 100L water as foliar spray at initial larval threshold.',
    safetyWarningAr:
      'يُحظر الرش وقت التزهير لحماية النحل. يُرتدى قفاز وكمامة واقية أثناء الخلط.',
    safetyWarningEn:
      'Do not spray during active pollination. Wear protective gloves and respirator during mixing.',
    phiDays: 7,
    imageUrl: IMG_INSECTICIDE,
    isActive: true,
  },
  {
    id: 'prod_azoxy_difen',
    nameAr: 'أميستار توب 32.5% SC (أزوكسي ستروبين + ديفينوكونازول)',
    nameEn: 'Amistar Top 32.5% SC Fungicide',
    category: 'fungicide',
    activeIngredientAr: 'أزوكسي ستروبين 20% + ديفينوكونازول 12.5%',
    activeIngredientEn: 'Azoxystrobin 20% + Difenoconazole 12.5%',
    manufacturer: 'Syngenta Crop Protection',
    packSizes: ['250 مل', '500 مل', '1 لتر'],
    unit: 'عبوة',
    price: 690,
    stockQty: 32,
    minStockAlert: 8,
    batchNumber: 'AZ-2026-112',
    expiryDate: '2028-03-15',
    registrationNumber: 'وزارة الزراعة رقم 1894',
    targetCrops: ['الطماطم', 'الخيار', 'البطاطس', 'القمح', 'المانجو'],
    targetPests: ['البياض الدقيقي', 'الندوة المبكرة', 'تبقع الأوراق', 'الصدأ'],
    dosageAr: '50 – 75 مل لكل 100 لتر ماء وقائيًا أو عند ظهور البقع الأولية كل 14 يومًا.',
    dosageEn: '50–75ml per 100L water preventatively or at early lesion onset every 14 days.',
    safetyWarningAr:
      'لا تخلط مع مبيدات النحاس أو المواد شديدة القلوية. التزم بفترة الأمان قبل الحصاد (PHI).',
    safetyWarningEn:
      'Do not tank-mix with copper or alkaline compounds. Respect mandatory Pre-Harvest Interval.',
    phiDays: 14,
    imageUrl: IMG_FUNGICIDE,
    isActive: true,
  },
  {
    id: 'prod_npk_20_20_20',
    nameAr: 'سماد متوازن NPK 20-20-20 + عناصر صغرى مخلّبة',
    nameEn: 'Balanced NPK 20-20-20 + Chelated TE',
    category: 'fertilizer',
    activeIngredientAr: 'نيتروجين 20% · فوسفور 20% · بوتاسيوم 20% + عناصر مخلّبة',
    activeIngredientEn: 'N 20% · P2O5 20% · K2O 20% + Chelated TE',
    manufacturer: 'Yara International',
    packSizes: ['1 كجم', '5 كجم', '25 كجم'],
    unit: 'شيكارة / عبوة',
    price: 280,
    stockQty: 85,
    minStockAlert: 15,
    batchNumber: 'NPK-2026-304',
    expiryDate: '2029-01-20',
    registrationNumber: 'تسجيل أسمدة رقم 4412',
    targetCrops: ['جميع محاصيل الخضر', 'الفاكهة', 'الصوب المحمية', 'المحاصيل الحقلية'],
    targetPests: ['ضعف النمو الخضري', 'نقص التوازن الغذائي'],
    dosageAr: '2 – 3 كجم / فدان عبر شبكة الري بالتنقيط مرتين أسبوعيًا أو 2 جم / لتر رشًا ورقيًا.',
    dosageEn: '2–3 kg/Feddan via drip fertigation twice weekly, or 2g/L foliar spray.',
    safetyWarningAr:
      'يُحفظ في مكان جاف ومغلق جيدًا بعيدًا عن الرطوبة المباشرة. لا يُخلط مع نترات الكالسيوم.',
    safetyWarningEn:
      'Store in dry sealed bags away from moisture. Do not mix with Calcium Nitrate in the same tank.',
    phiDays: 0,
    imageUrl: IMG_NPK_20,
    isActive: true,
  },
  {
    id: 'prod_iron_eddha',
    nameAr: 'حديد مخلبي EDDHA 6% (أورثو-أورثو 4.8%)',
    nameEn: 'Chelated Iron EDDHA 6% (4.8% o-o)',
    category: 'micronutrient',
    activeIngredientAr: 'حديد مخلبي على EDDHA (أورثو-أورثو 4.8%)',
    activeIngredientEn: 'Chelated Iron EDDHA 6% (4.8% o-o)',
    manufacturer: 'ICL Specialty',
    packSizes: ['1 كجم', '5 كجم'],
    unit: 'عبوة',
    price: 540,
    stockQty: 18,
    minStockAlert: 10,
    batchNumber: 'FE-2026-077',
    expiryDate: '2028-11-15',
    registrationNumber: 'تسجيل مخصبات رقم 3918',
    targetCrops: ['الموالح', 'العنب', 'المانجو', 'الفراولة', 'الزيتون'],
    targetPests: ['اصفرار الأوراق الحديثة (الكلوروزيس)', 'نقص الحديد في التربة الجيرية'],
    dosageAr: '1 – 2 كجم / فدان حقنًا في شبكة التنقيط أو 15 – 30 جم للشجرة البالغة.',
    dosageEn: '1–2 kg/Feddan via drip injection or 15–30g per mature orchard tree.',
    safetyWarningAr:
      'يُفضل الحقن في آخر ثلث من دورة الري لضمان بقاء المحلول بمنطقة الجذور الفعالة.',
    safetyWarningEn:
      'Inject during the final third of the irrigation cycle to keep chelates in the active root zone.',
    phiDays: 0,
    imageUrl: IMG_IRON_CHELATE,
    isActive: true,
  },
  {
    id: 'prod_tomato_f1',
    nameAr: 'تقاوي طماطم هجين 023 / F1 مقاوم للفيروس',
    nameEn: 'F1 Hybrid Tomato Seeds (TYLCV Resistant)',
    category: 'seeds',
    activeIngredientAr: 'نسبة إنبات 96% · مقاوم لفيروس TYLCV والفيوزاريوم والنيماتودا',
    activeIngredientEn: '96% Germination · TYLCV, Fusarium & Nematode Resistant',
    manufacturer: 'Rijk Zwaan / Seminis',
    packSizes: ['1000 بذرة', '5000 بذرة'],
    unit: 'مغلف',
    price: 1450,
    stockQty: 22,
    minStockAlert: 5,
    batchNumber: 'SD-2026-501',
    expiryDate: '2027-12-31',
    registrationNumber: 'إدارة التقاوي رقم 712',
    targetCrops: ['الطماطم المحمية', 'الطماطم الحقلية'],
    targetPests: ['فيروس تجعد الأوراق الأصفر', 'الذبول الفيوزاريومي', 'النيماتودا'],
    dosageAr: 'معدل الزراعة 6000 – 7500 شتلة للفدان على مسافات 40 سم بين النباتات.',
    dosageEn: 'Transplant 6,000–7,500 seedlings per Feddan at 40cm intra-row spacing.',
    safetyWarningAr:
      'تُحفظ العبوات مغلقة في درجة حرارة أقل من 18 مئوية ورطوبة منخفضة قبل التشتيل.',
    safetyWarningEn:
      'Store sealed packets below 18°C in low humidity prior to nursery sowing.',
    phiDays: 0,
    imageUrl: IMG_TOMATO_SEEDS,
    isActive: true,
  },
  {
    id: 'prod_drip_gr',
    nameAr: 'خراطيم ري بالتنقيط GR 16 مم (لفة 400 متر)',
    nameEn: 'GR Drip Irrigation Line 16mm (400m Roll)',
    category: 'irrigation',
    activeIngredientAr: 'بولي إيثيلين بيور مقاوم للأشعة فوق البنفسجية · تصرف 4 لتر/ساعة',
    activeIngredientEn: 'UV-Stabilized Virgin HDPE · 4L/h Emitter Flow',
    manufacturer: 'Netafim Precision',
    packSizes: ['لفة 400 متر', 'لفة 200 متر'],
    unit: 'لفة',
    price: 1850,
    stockQty: 14,
    minStockAlert: 5,
    batchNumber: 'IR-2026-88',
    expiryDate: '2032-01-01',
    registrationNumber: 'مواصفة قياسية ISO 9261',
    targetCrops: ['البساتين', 'الخضر المكشوفة', 'الزراعات الصحراوية'],
    targetPests: ['تفاوت توزيع المياه', 'انسداد النقاطات', 'إهدار الأسمدة'],
    dosageAr: 'ضغط التشغيل المثالي 1.2 – 2.5 بار مع تركيب فلتر ديسك 120 مش قبل الخط الرئيسي.',
    dosageEn: 'Operating pressure 1.2–2.5 bar with 120-mesh disc filtration upstream.',
    safetyWarningAr:
      'يُجرى غسيل دوري للخطوط بحمض الفوسفوريك أو النيتريك المخفف لمنع ترسبات الكالسيوم.',
    safetyWarningEn:
      'Flush laterals periodically with diluted phosphoric/nitric acid to prevent emitter scaling.',
    phiDays: 0,
    imageUrl: IMG_DRIP_IRRIGATION,
    isActive: true,
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art_tuta_control',
    titleAr: 'البرنامج المتكامل لمكافحة حافرة أنفاق الطماطم (Tuta absoluta)',
    titleEn: 'Integrated Management Protocol for Tomato Leafminer (Tuta absoluta)',
    category: 'pests',
    summaryAr:
      'خطوات التشخيص المبكر في الصوب والحقول، وتدوير المجموعات الكيميائية لمنع المناعة الحشرية.',
    summaryEn:
      'Early pheromone scouting in greenhouses and active-ingredient rotation to prevent resistance.',
    contentAr:
      'تُعد فراشة التوتا أبسولوتا من أخطر الآفات الاقتصادية على محصول الطماطم. يعتمد نجاح المكافحة على الدمج بين المصائد الفرمونية بمعدل 2–3 مصائد للفدان، وإزالة الأوراق المصابة مبكرًا، ثم تطبيق برنامج تدوير للمبيدات بحيث لا تتكرر نفس المادة الفعالة مرتين متتاليتين.\n\n1. الأسبوع الأول: الرش بمادة إيماميكتين بنزوات 5% بمعدل 75 جم/100 لتر ماء عند وصول الفخ إلى 5 فراشات يوميًا.\n2. الأسبوع الثاني: متابعة الفقس الجديد واستخدام مانع انسلاخ متخصص.\n3. الالتزام الصارم بفترة ما قبل الحصاد (PHI = 7 أيام) لضمان سلامة الثمار للتصدير والاستهلاك المحلي.',
    contentEn:
      'Tuta absoluta poses severe yield risks in tomato production. Effective control combines pheromone traps (2–3 per Feddan), early sanitation of mined leaves, and strict active ingredient rotation.\n\n1. Week 1: Apply Emamectin Benzoate 5% SG at 75g/100L water when trap counts reach threshold.\n2. Week 2: Follow up with a distinct MoA ovicide/IGR.\n3. Strictly observe the 7-day Pre-Harvest Interval (PHI).',
    targetCrop: 'الطماطم',
    recommendedProductIds: ['prod_emamectin_5', 'prod_tomato_f1'],
    imageUrl: LIBRARY_FIELD_IMAGE,
    readMinutes: 5,
    publishedAt: '2026-10-18',
  },
  {
    id: 'art_citrus_fertigation',
    titleAr: 'جدول التسميد الاحترافي للموالح خلال مرحلتي التزهير والعقد',
    titleEn: 'Precision Citrus Fertigation Schedule for Flowering & Fruit Set',
    category: 'fertilization',
    summaryAr:
      'توازن النيتروجين والفوسفور والبوتاسيوم مع الحديد المخلبي EDDHA لتقليل تساقط العقد الصغير.',
    summaryEn:
      'Balancing NPK ratios alongside EDDHA chelated iron to minimize post-bloom fruit drop.',
    contentAr:
      'تحديد الاحتياجات السمادية للموالح في الأراضي الرملية والجيرية يتطلب ضبط رقم الحموضة (pH) لمحلول التسميد وتجنب الإفراط في النيتروجين وقت التزهير.\n\n• قبل التزهير بأسبوعين: دفعة متوازنة NPK 20-20-20 بمعدل 3 كجم/فدان مع إضافة حديد مخلبي EDDHA 6% لعلاج أي اصفرار مبكر.\n• بعد تمام العقد: رفع نسبة البوتاسيوم والفوسفور لدعم انقسام الخلايا وثبات العقد.\n• يُنصح بالرش الورقي بالعناصر الصغرى (زنك ومنجنيز وبورون) صباحًا قبل ارتفاع الحرارة.',
    contentEn:
      'Managing citrus nutrition in calcareous and sandy soils requires controlled solution pH and avoiding excessive nitrogen during bloom.\n\n• Pre-bloom: Apply balanced NPK 20-20-20 at 3 kg/Feddan plus Iron EDDHA 6%.\n• Post-fruit set: Shift toward Phosphorus and Potassium to reinforce cell division and retention.',
    targetCrop: 'الموالح',
    recommendedProductIds: ['prod_npk_20_20_20', 'prod_iron_eddha', 'prod_drip_gr'],
    imageUrl: IMG_NPK_20,
    readMinutes: 6,
    publishedAt: '2026-10-29',
  },
  {
    id: 'art_powdery_mildew',
    titleAr: 'تشخيص والوقاية من البياض الدقيقي والندوة المبكرة في الخضر',
    titleEn: 'Diagnosing and Preventing Powdery Mildew & Early Blight in Vegetables',
    category: 'diseases',
    summaryAr:
      'كيف تفرق بين الإصابات الفطرية على الأوراق وتختار المبيد الوقائي والعلاجي المناسب.',
    summaryEn:
      'Distinguishing foliar fungal lesions and timing preventive strobilurin-triazole sprays.',
    contentAr:
      'ينشط البياض الدقيقي مع تذبذب الرطوبة ودرجات الحرارة المعتدلة داخل الصوب، ويظهر كبقع دقيقية بيضاء على السطح العلوي للأوراق. بينما تظهر الندوة المبكرة كبقع دائرية ذات حلقات متداخلة.\n\nيُوصى بالتدخل الوقائي بمبيد ثنائي الفعل (أزوكسي ستروبين + ديفينوكونازول) مع تحسين التهوية وتقليل الرطوبة الليلية وتجنب الري بالرشاشات في نهاية اليوم.',
    contentEn:
      'Powdery mildew thrives under fluctuating greenhouse humidity, forming white talcum-like colonies on upper leaf surfaces, whereas early blight produces concentric target-ring lesions.\n\nPreventive dual-action Azoxystrobin + Difenoconazole coupled with greenhouse ventilation offers reliable season-long protection.',
    targetCrop: 'الخيار والطماطم',
    recommendedProductIds: ['prod_azoxy_difen'],
    imageUrl: IMG_FUNGICIDE,
    readMinutes: 4,
    publishedAt: '2026-11-04',
  },
  {
    id: 'art_greenhouse_tomato_guide',
    titleAr: 'الدليل الفني لزراعة وإدارة الطماطم داخل الصوب المحمية',
    titleEn: 'Technical Manual for Protected Greenhouse Tomato Cultivation',
    category: 'crops',
    summaryAr:
      'من تعقيم التربة واختيار الهجن المقاومة للفيروسات وحتى ضبط الري بالتنقيط والحصاد.',
    summaryEn:
      'From soil solarization and TYLCV-resistant hybrids to drip fertigation calibration.',
    contentAr:
      'يتطلب الاستثمار في الصوب الزراعية اختيار هجين عالي المقاومة للأمراض الفيروسية مثل TYLCV، مع معايرة خطوط الري بالتنقيط ذاتية التعويض لضمان تجانس الرطوبة حول جذور كل نبات.\n\nيشمل الدليل جدول الري اليومي حسب عمر النبات، ومراقبة التوصيل الكهربائي (EC) لمحلول التسميد بحيث لا يتجاوز 2.2 مللي موز في المراحل الأولى.',
    contentEn:
      'Profitable greenhouse tomato cultivation starts with TYLCV-resistant F1 hybrids and pressure-compensating drip lines to ensure uniform root-zone moisture and EC stability.',
    targetCrop: 'الطماطم المحمية',
    recommendedProductIds: ['prod_tomato_f1', 'prod_drip_gr', 'prod_npk_20_20_20'],
    imageUrl: LIBRARY_FIELD_IMAGE,
    readMinutes: 7,
    publishedAt: '2026-11-10',
  },
  {
    id: 'art_pesticide_safety_bulletin',
    titleAr: 'النشرة الرسمية المعتمدة لاشتراطات تداول المبيدات وفترة الأمان (PHI)',
    titleEn: 'Official Regulatory Bulletin on Pesticide Handling & Pre-Harvest Intervals',
    category: 'bulletins',
    summaryAr:
      'الضوابط القانونية والفنية لتخزين المبيدات، قراءة بطاقة العبوة، وضمان خلو المحاصيل من المتبقيات.',
    summaryEn:
      'Legal and technical compliance for agrochemical storage, label adherence, and residue-free harvests.',
    contentAr:
      'تخضع جميع المبيدات والمخصبات الزراعية المتداولة عبر المنصة للرقابة والتسجيل الرسمي. يجب على المزارع والمهندس المشرف الالتزام التام بالتوصيات المطبوعة على الملصق الرسمي:\n\n1. التحقق من رقم التسجيل وتاريخ الصلاحية ورقم التشغيلة (Batch Number) قبل الاستخدام.\n2. عدم تجاوز الجرعة الموصى بها أو خلط مبيدات غير متوافقة كيميائيًا.\n3. التزام فترة ما قبل الحصاد (PHI) بدقة قبل جمع المحصول لضمان سلامة المستهلك وقبول الشحنات التصديرية.',
    contentEn:
      'All agrochemicals distributed via this platform comply with official registration standards. Always verify batch number, expiry date, chemical compatibility, and mandatory Pre-Harvest Interval (PHI) before harvest.',
    targetCrop: 'جميع المحاصيل',
    recommendedProductIds: ['prod_emamectin_5', 'prod_azoxy_difen'],
    imageUrl: IMG_INSECTICIDE,
    readMinutes: 4,
    publishedAt: '2026-11-12',
  },
];