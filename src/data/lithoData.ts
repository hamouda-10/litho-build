export const ASSET_URLS = {
  pavilion:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_083329_68b0ca3f-6258-4754-9fba-bd40cf713b1a.png&w=1200&q=90',
  dome:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_083327_11ed27de-4ed3-4b0e-84f7-b730a41b8777.png&w=1200&q=90',
  column:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_083329_f17edee0-14be-4e87-9f31-f75cf8a6157b.png&w=1200&q=90',
} as const;

export interface CraftService {
  id: string;
  label: string;
  labelAr: string;
  category: string;
  categoryAr: string;
  summary: string;
  summaryAr: string;
  deliverables: string[];
  deliverablesAr: string[];
  timeline: string;
  timelineAr: string;
  caseNote: string;
  caseNoteAr: string;
}

export interface CraftColumn {
  id: string;
  title: string;
  titleAr: string;
  items: CraftService[];
}

export const CRAFT_COLUMNS: CraftColumn[] = [
  {
    id: 'concept',
    title: 'Concept',
    titleAr: 'المفهوم',
    items: [
      {
        id: 'strategy',
        label: 'Strategy & Positioning',
        labelAr: 'الاستراتيجية والتموضع',
        category: 'Concept',
        categoryAr: 'المفهوم',
        summary:
          'We translate architectural blueprints and urban briefs into compelling cultural narratives that attract investors, juries, and collectors before ground is broken.',
        summaryAr:
          'نحوّل المخططات المعمارية إلى سرديات ثقافية وبصرية متكاملة تستقطب المستثمرين ولجان التحكيم قبل بدء التنفيذ.',
        deliverables: [
          'Architectural Positioning Manifesto',
          'Visual Mood & Light Language System',
          'Audience & Competition Narrative Deck',
        ],
        deliverablesAr: [
          'وثيقة التموضع المعماري والسرد المكاني',
          'نظام اللغة البصرية وتوجيه الإضاءة',
          'ملف عرض المسابقات والمستثمرين',
        ],
        timeline: '2 – 3 Weeks',
        timelineAr: '٢ – ٣ أسابيع',
        caseNote: 'Applied across 14 international museum and waterfront competitions.',
        caseNoteAr: 'طُبّق في ١٤ مسابقة عالمية للمتاحف والواجهات المعمارية.',
      },
      {
        id: 'spatial-storytelling',
        label: 'Spatial Storytelling',
        labelAr: 'السرد المكاني',
        category: 'Concept',
        categoryAr: 'المفهوم',
        summary:
          'Choreographing human sightlines, solar arcs, and acoustic atmosphere so every frame conveys how a building feels at dawn, noon, and twilight.',
        summaryAr:
          'تصميم مسارات النظر وزوايا الشمس والمزاج المكاني ليعيش المشاهد إحساس المبنى في الفجر والظهيرة والغسق.',
        deliverables: [
          'Camera Sequence & Sightline Boards',
          'Diurnal Solar Lighting Script',
          'Material Tactility Direction',
        ],
        deliverablesAr: [
          'لوحات تسلسل الكاميرا وخطوط النظر',
          'سيناريو الإضاءة الشمسية اليومي',
          'توجيه ملمس المواد الطبيعية',
        ],
        timeline: '2 – 4 Weeks',
        timelineAr: '٢ – ٤ أسابيع',
        caseNote: 'Anchored the Algarve Pavilion monograph and global press launch.',
        caseNoteAr: 'شكّل الأساس البصري لإطلاق جناح الغارف المعماري عالمياً.',
      },
      {
        id: 'creative-direction',
        label: 'Creative Direction',
        labelAr: 'الإخراج الإبداعي',
        category: 'Concept',
        categoryAr: 'المفهوم',
        summary:
          'End-to-end artistic stewardship uniting architectural photography principles, sculptural typography, and digital exhibition pacing.',
        summaryAr:
          'إشراف فني متكامل يجمع بين التصوير المعماري والطباعة النحتية وإيقاع المعارض الرقمية.',
        deliverables: [
          'Art Direction Bible & Lookbook',
          'Color Grading & Film Emulation LUTs',
          'Exhibition & Monograph Supervision',
        ],
        deliverablesAr: [
          'دليل الإخراج الفني والهوية البصرية',
          'معالجة الألوان ومحاكاة الفيلم',
          'الإشراف على المعارض والمنشورات',
        ],
        timeline: '3 – 6 Weeks',
        timelineAr: '٣ – ٦ أسابيع',
        caseNote: 'Directing multi-studio visual campaigns across Milan, Zurich, and Kyoto.',
        caseNoteAr: 'إخراج حملات بصرية متعددة الاستوديوهات في ميلانو وزيورخ وكيوتو.',
      },
    ],
  },
  {
    id: 'visuals',
    title: 'Visuals',
    titleAr: 'المرئيات',
    items: [
      {
        id: '3d-visualisation',
        label: '3D Visualisation',
        labelAr: 'التجسيد ثلاثي الأبعاد',
        category: 'Visuals',
        categoryAr: 'المرئيات',
        summary:
          'Physically calibrated digital masonry, travertine, weathered brass, and atmospheric haze rendered with museum-grade editorial composition.',
        summaryAr:
          'مواد معمارية معايرة فيزيائياً من الحجر الرملي والنحاس المعتّق والضباب الجوي بتكوينات فنية فائقة الدقة.',
        deliverables: [
          '8K Print-Ready Hero Perspectives',
          'Atmospheric Interior Vignettes',
          'Material & Lighting Variation Studies',
        ],
        deliverablesAr: [
          'مناظير رئيسية بدقة 8K للطباعة والعرض',
          'لقطات داخلية غنية بالأجواء الضوئية',
          'دراسات تنوّع الخامات والإضاءة',
        ],
        timeline: '3 – 5 Weeks',
        timelineAr: '٣ – ٥ أسابيع',
        caseNote: 'Physically accurate ray-traced stone weathering and skylight bounce.',
        caseNoteAr: 'محاكاة دقيقة لانعكاس الضوء الطبيعي وتفاصيل الحجر المعماري.',
      },
      {
        id: 'archviz-rendering',
        label: 'Archviz Rendering',
        labelAr: 'الإظهار المعماري',
        category: 'Visuals',
        categoryAr: 'المرئيات',
        summary:
          'Precision exterior, aerial, and sectional renderings built directly from BIM and CAD models to accelerate planning approvals and pre-sales.',
        summaryAr:
          'إظهار معماري دقيق للواجهات واللقطات الجوية والمقاطع مبني مباشرة من ملفات BIM وCAD لتسريع الموافقات والمبيعات.',
        deliverables: [
          'Aerial Masterplan Perspectives',
          'Architectural Section-Perspectives',
          'Dawn / Dusk Facade Illumination Sets',
        ],
        deliverablesAr: [
          'مناظير جوية للمخططات الرئيسية',
          'مقاطع منظورية معمارية تفصيلية',
          'سلاسل إضاءة الواجهات نهاراً وليلاً',
        ],
        timeline: '2 – 4 Weeks',
        timelineAr: '٢ – ٤ أسابيع',
        caseNote: 'Delivered 96% pre-sale absorption for Zurich residential towers.',
        caseNoteAr: 'ساهمت في تحقيق نسبة مبيعات مسبقة ٩٦٪ لأبراج سكنية في زيورخ.',
      },
      {
        id: 'post-production',
        label: 'Post Production',
        labelAr: 'ما بعد الإنتاج',
        category: 'Visuals',
        categoryAr: 'المرئيات',
        summary:
          'Fine photographic finishing—optical lens falloff, subtle grain choreography, tonal sculpting, and atmospheric depth integration.',
        summaryAr:
          'تشطيب فوتوغرافي دقيق يشمل خصائص العدسات والحبيبات السينمائية ونحت التباين الضوئي ودمج العمق الجوي.',
        deliverables: [
          '32-Bit EXR Multi-Pass Compositing',
          'Analog Grain & Halation Mastering',
          'Print & Large-Format Gallery Grading',
        ],
        deliverablesAr: [
          'دمج طبقات الإضاءة بدقة 32-Bit EXR',
          'معالجة الحبيبات والوهج السينمائي',
          'تجهيز الألوان للمعارض والطباعة الكبرى',
        ],
        timeline: '1 – 2 Weeks',
        timelineAr: '١ – ٢ أسبوع',
        caseNote: 'Calibrated for architectural press, billboards, and museum monographs.',
        caseNoteAr: 'معايرة خصيصاً للمجلات المعمارية والمعارض والمنشورات الفاخرة.',
      },
    ],
  },
  {
    id: 'interactive',
    title: 'Interactive',
    titleAr: 'التفاعلي',
    items: [
      {
        id: 'webgl-experiences',
        label: 'WebGL Experiences',
        labelAr: 'تجارب WebGL',
        category: 'Interactive',
        categoryAr: 'التفاعلي',
        summary:
          'Bespoke browser-native point clouds, custom GLSL light shaders, and scroll-choreographed architectural sculptures running smoothly at 60fps.',
        summaryAr:
          'سحب نقطية مخصصة للويب ومظللات GLSL للضوء ومنحوتات معمارية تتشكل مع التمرير بسلاسة ٦٠ إطاراً بالثانية.',
        deliverables: [
          'Custom Three.js & GLSL Shader Systems',
          'Scroll-Morphing Spatial Showcases',
          'Mobile-Adaptive WebGL Pipelines',
        ],
        deliverablesAr: [
          'أنظمة Three.js ومظللات GLSL مخصصة',
          'عروض مكانية متحولة مع التمرير',
          'أداء متكيف بسلاسة مع الهواتف والحواسيب',
        ],
        timeline: '4 – 8 Weeks',
        timelineAr: '٤ – ٨ أسابيع',
        caseNote: 'Powers flagship digital launches for developers and design houses.',
        caseNoteAr: 'يقود الإطلاقات الرقمية الكبرى لشركات التطوير ودور التصميم.',
      },
      {
        id: 'realtime-3d',
        label: 'Real-time 3D',
        labelAr: 'ثلاثي الأبعاد فوري',
        category: 'Interactive',
        categoryAr: 'التفاعلي',
        summary:
          'Interactive architectural configurators and live solar-angle explorers enabling buyers to walk spaces and inspect materials in real time.',
        summaryAr:
          'مستكشفات معمارية فورية تتيح للعملاء التجول داخل الفراغات وتبديل الخامات وزوايا الشمس بشكل مباشر.',
        deliverables: [
          'Live Material & Finish Switchers',
          'Interactive Sun & Shadow Simulators',
          'Sales Gallery Touchscreen Builds',
        ],
        deliverablesAr: [
          'مبدلات خامات وتشطيبات مباشرة',
          'محاكيات فورية للشمس والظلال',
          'نسخ مخصصة لشاشات صالات العرض',
        ],
        timeline: '5 – 9 Weeks',
        timelineAr: '٥ – ٩ أسابيع',
        caseNote: 'Deployed in private architectural sales galleries across Europe.',
        caseNoteAr: 'مستخدمة في صالات العرض المعمارية الخاصة في أنحاء أوروبا.',
      },
      {
        id: 'experiential-ui',
        label: 'Experiential UI',
        labelAr: 'واجهات تجريبية',
        category: 'Interactive',
        categoryAr: 'التفاعلي',
        summary:
          'Editorial web typography, tactile cursor choreography, and disciplined motion design that frames architecture without visual clutter.',
        summaryAr:
          'طباعة تحريرية دقيقة وحركة مؤشر تفاعلية وتصميم حركي متزن يبرز العمارة دون أي تشويش بصري.',
        deliverables: [
          'Kinetic Typography Systems',
          'Micro-Interaction & Motion Specs',
          'Design-to-Code Frontend Engineering',
        ],
        deliverablesAr: [
          'أنظمة طباعة حركية متقدمة',
          'تفاعلات دقيقة ومواصفات حركة مخصصة',
          'هندسة واجهات أمامية متكاملة',
        ],
        timeline: '3 – 6 Weeks',
        timelineAr: '٣ – ٦ أسابيع',
        caseNote: 'Built to WCAG AA clarity while maintaining exhibition-grade restraint.',
        caseNoteAr: 'مصممة بمعايير وضوح عالية مع أناقة بصرية بمستوى المتاحف.',
      },
    ],
  },
  {
    id: 'film',
    title: 'Film',
    titleAr: 'الأفلام',
    items: [
      {
        id: 'cinematic-renders',
        label: 'Cinematic Renders',
        labelAr: 'عروض سينمائية',
        category: 'Film',
        categoryAr: 'الأفلام',
        summary:
          'Slow, meditative architectural camera glides capturing drifting dust motes, rippling water caustics, and shifting daylight across concrete and stone.',
        summaryAr:
          'حركات كاميرا معمارية هادئة تلتقط انسياب الضوء وذرات الغبار وانعكاسات المياه على الحجر والخرسانة.',
        deliverables: [
          '4K 24fps Architectural Short Films',
          'Bespoke Spatial Soundscapes',
          'Exhibition Loop Cuts (Vertical & Wide)',
        ],
        deliverablesAr: [
          'أفلام معمارية قصيرة بدقة 4K',
          'تصميم صوتي مكاني مخصص',
          'نسخ عرض مستمر للمعارض والشاشات',
        ],
        timeline: '4 – 7 Weeks',
        timelineAr: '٤ – ٧ أسابيع',
        caseNote: 'Screened at Venice Architecture Biennale collateral pavilions.',
        caseNoteAr: 'عُرضت في أجنحة مرافقة لبينالي البندقية للعمارة.',
      },
      {
        id: 'motion-design',
        label: 'Motion Design',
        labelAr: 'تصميم الحركة',
        category: 'Film',
        categoryAr: 'الأفلام',
        summary:
          'Architectural diagram animations, structural assembly sequences, and typographic title systems that clarify complex engineering elegantly.',
        summaryAr:
          'تحريك المخططات المعمارية وتسلسلات التجميع الإنشائي وعناوين الطباعة الحركية لشرح الهندسة المعقدة بأناقة.',
        deliverables: [
          'Animated Structural Exploded Views',
          'Kinetic Identity & Title Packages',
          'Social & Keynote Motion Snippets',
        ],
        deliverablesAr: [
          'مناظير إنشائية مفككة ومتحركة',
          'حزم هوية حركية وعناوين سينمائية',
          'مقاطع عرض للمؤتمرات والمنصات',
        ],
        timeline: '2 – 4 Weeks',
        timelineAr: '٢ – ٤ أسابيع',
        caseNote: 'Clarifies structural concepts for international competition juries.',
        caseNoteAr: 'تبسّط الأفكار الإنشائية المعقدة للجان التحكيم الدولية.',
      },
      {
        id: 'brand-films',
        label: 'Brand Films',
        labelAr: 'أفلام الهوية',
        category: 'Film',
        categoryAr: 'الأفلام',
        summary:
          'Hybrid live-action and CG manifestos profiling architectural studios, craftsmen, and landmark developments from quarry to skyline.',
        summaryAr:
          'أفلام تجمع التصوير الواقعي والرسوم الحاسوبية لتوثيق الاستوديوهات المعمارية والحرفيين والمشاريع الأيقونية.',
        deliverables: [
          'Flagship 90–120s Manifesto Film',
          'Director Treatment & Storyboard',
          'Multi-Channel Master Deliverables',
        ],
        deliverablesAr: [
          'فيلم رئيسي للهوية بمدة ٩٠–١٢٠ ثانية',
          'معالجة إخراجية وقصة مصورة كاملة',
          'نسخ نهائية متعددة القنوات',
        ],
        timeline: '6 – 10 Weeks',
        timelineAr: '٦ – ١٠ أسابيع',
        caseNote: 'Blending architectural cinematography with tactile physical material studies.',
        caseNoteAr: 'تمزج التصوير السينمائي المعماري بدراسات الخامات الملموسة.',
      },
    ],
  },
];

export interface GuildMember {
  id: string;
  name: string;
  role: string;
  roleAr: string;
  outlined: boolean;
  city: string;
  cityAr: string;
  years: string;
  bio: string;
  bioAr: string;
  signatureWork: string;
}

export interface GuildRow {
  id: string;
  duration: number;
  reverse?: boolean;
  first?: boolean;
  members: GuildMember[];
}

export const GUILD_ROWS: GuildRow[] = [
  {
    id: 'row-1',
    duration: 32,
    first: true,
    members: [
      {
        id: 'aurelio',
        name: 'Aurelio',
        role: '3D Artist',
        roleAr: 'فنان ثلاثي الأبعاد',
        outlined: false,
        city: 'Milan',
        cityAr: 'ميلانو',
        years: '9 yrs',
        bio: 'Specialises in carved limestone, weathered travertine, and monolithic concrete shading for cultural institutions.',
        bioAr: 'متخصص في محاكاة الحجر الجيري والترافرتين والخرسانة المعمارية للمؤسسات الثقافية.',
        signatureWork: 'Casa Solis — Algarve Pavilion',
      },
      {
        id: 'dina',
        name: 'Dina',
        role: 'Architect',
        roleAr: 'مهندسة معمارية',
        outlined: true,
        city: 'Zurich',
        cityAr: 'زيورخ',
        years: '11 yrs',
        bio: 'Bridges structural tectonics and visual composition, ensuring every digital perspective respects real engineering tolerances.',
        bioAr: 'تربط بين التكتونية الإنشائية والتكوين البصري لضمان واقعية كل منظور رقمي.',
        signatureWork: 'Monolith Tower — Zurich',
      },
      {
        id: 'hugo',
        name: 'Hugo',
        role: 'Developer',
        roleAr: 'مطور برمجيات',
        outlined: false,
        city: 'Milan',
        cityAr: 'ميلانو',
        years: '8 yrs',
        bio: 'Crafts kinetic scroll architectures, high-precision typographic engines, and zero-latency interactive exhibitions.',
        bioAr: 'يبني تجارب التمرير الحركي ومحركات الطباعة التفاعلية والمعارض الرقمية فائقة السلاسة.',
        signatureWork: 'Oculo Museum Digital Archive',
      },
      {
        id: 'selma',
        name: 'Selma',
        role: 'Creative Director',
        roleAr: 'مديرة إبداعية',
        outlined: true,
        city: 'Zurich',
        cityAr: 'زيورخ',
        years: '14 yrs',
        bio: 'Co-founder of LITHO. Guides architectural narrative, light choreography, and monograph direction across global commissions.',
        bioAr: 'شريكة مؤسسة في LITHO، تقود السرد المعماري وتصميم الإضاءة والإخراج الفني عالمياً.',
        signatureWork: 'Thermae Sanctuary — Kyoto',
      },
    ],
  },
  {
    id: 'row-2',
    duration: 35,
    reverse: true,
    members: [
      {
        id: 'piero',
        name: 'Piero',
        role: 'CG Supervisor',
        roleAr: 'مشرف رسوميات حاسوبية',
        outlined: false,
        city: 'Milan',
        cityAr: 'ميلانو',
        years: '12 yrs',
        bio: 'Oversees physically based rendering pipelines, photogrammetry stone libraries, and high-resolution master frame fidelity.',
        bioAr: 'يشرف على مسارات الإظهار الفيزيائي ومكتبات المسح الضوئي للحجر وجودة الإطارات النهائية.',
        signatureWork: 'Oculo Museum — Milan Rotunda',
      },
      {
        id: 'vera',
        name: 'Vera',
        role: 'Motion Designer',
        roleAr: 'مصممة حركة',
        outlined: true,
        city: 'Tokyo',
        cityAr: 'طوكيو',
        years: '7 yrs',
        bio: 'Directs architectural film pacing, typographic rhythm, and kinetic structural diagrams for exhibitions and keynotes.',
        bioAr: 'تخرج إيقاع الأفلام المعمارية وحركة الطباعة والرسوم الإنشائية التوضيحية.',
        signatureWork: 'Venice Biennale Pavilion Reel',
      },
      {
        id: 'anselm',
        name: 'Anselm',
        role: 'Technical Artist',
        roleAr: 'فنان تقني',
        outlined: false,
        city: 'Zurich',
        cityAr: 'زيورخ',
        years: '9 yrs',
        bio: 'Authors procedural masonry tools, volumetric haze solvers, and particle-cloud spatial samplers.',
        bioAr: 'يطور أدوات البناء الإجرائي ومحاكي الضباب الحجمي وأنظمة السحب النقطية المكانية.',
        signatureWork: 'LITHO 60K Light Cloud Engine',
      },
      {
        id: 'lia',
        name: 'Lia',
        role: 'Product Designer',
        roleAr: 'مصممة منتجات رقمية',
        outlined: true,
        city: 'Milan',
        cityAr: 'ميلانو',
        years: '6 yrs',
        bio: 'Designs restrained digital interfaces and sales-gallery touch experiences tailored to architectural monographs.',
        bioAr: 'تصمم واجهات رقمية هادئة وتجارب شاشات صالات العرض المعمارية.',
        signatureWork: 'Monolith Interactive Explorer',
      },
    ],
  },
  {
    id: 'row-3',
    duration: 30,
    members: [
      {
        id: 'ottavio',
        name: 'Ottavio',
        role: 'Lighting Artist',
        roleAr: 'فنان إضاءة',
        outlined: false,
        city: 'Milan',
        cityAr: 'ميلانو',
        years: '10 yrs',
        bio: 'Sculpts Mediterranean noon glare, northern winter overcast, and warm architectural interior grazing light.',
        bioAr: 'ينحت إضاءة الظهيرة المتوسطية والضوء الشتوي الخافت ولمسات الإضاءة الداخلية الدافئة.',
        signatureWork: 'Casa Solis — Solar Study',
      },
      {
        id: 'mara',
        name: 'Mara',
        role: 'Interior Designer',
        roleAr: 'مصممة داخلية',
        outlined: true,
        city: 'Zurich',
        cityAr: 'زيورخ',
        years: '8 yrs',
        bio: 'Curates tactile timber, raw linen, bronze hardware, and bespoke furniture staging inside unbuilt spaces.',
        bioAr: 'تنسق الأخشاب الطبيعية والكتان الخام والبرونز والأثاث المصمم خصيصاً للفراغات المستقبلية.',
        signatureWork: 'Thermae Sanctuary — Kyoto',
      },
      {
        id: 'ezio',
        name: 'Ezio',
        role: 'WebGL Developer',
        roleAr: 'مطور WebGL',
        outlined: false,
        city: 'Milan',
        cityAr: 'ميلانو',
        years: '9 yrs',
        bio: 'Engineers custom GLSL point shaders, post-processing grain passes, and smooth real-time 3D browser sculptures.',
        bioAr: 'يهندس مظللات GLSL المخصصة وتأثيرات الحبيبات السينمائية والمنحوتات ثلاثية الأبعاد على الويب.',
        signatureWork: 'LITHO Interactive Morph',
      },
      {
        id: 'nives',
        name: 'Nives',
        role: 'Film Producer',
        roleAr: 'منتجة أفلام',
        outlined: true,
        city: 'Tokyo',
        cityAr: 'طوكيو',
        years: '11 yrs',
        bio: 'Coordinates international shoots, studio partnerships, sound designers, and exhibition premieres across three time zones.',
        bioAr: 'تنسق الإنتاج السينمائي وشراكات الاستوديوهات ومصممي الصوت والعروض الأولى عالمياً.',
        signatureWork: 'Kyoto Sanctuary Manifesto Film',
      },
    ],
  },
];

export interface ArchitecturalWork {
  id: string;
  index: string;
  title: string;
  titleAr: string;
  location: string;
  locationAr: string;
  typology: string;
  typologyAr: string;
  year: string;
  deliverable: string;
  deliverableAr: string;
  blueprintType: 'pavilion' | 'rotunda' | 'monolith' | 'thermae';
  client: string;
  area: string;
  elevation: string;
  description: string;
  descriptionAr: string;
  lightingNotes: {
    noon: string;
    golden: string;
    twilight: string;
  };
}

export const SELECTED_WORKS: ArchitecturalWork[] = [
  {
    id: 'casa-solis',
    index: '01',
    title: 'Casa Solis Pavilion',
    titleAr: 'جناح كاسا سوليس',
    location: 'Algarve, Portugal',
    locationAr: 'الغارف، البرتغال',
    typology: 'Modernist Villa',
    typologyAr: 'فيلا حديثة',
    year: '2026',
    deliverable: 'WebGL + 8K Monograph',
    deliverableAr: 'WebGL + كتاب مصور 8K',
    blueprintType: 'pavilion',
    client: 'Atelier Vale & Partners',
    area: '1,420 m²',
    elevation: '+38m Coastal Limestone Cliff',
    description:
      'A cantilevered sandstone roof slab resting on eight slender columns above a two-step travertine plinth. Visualised eighteen months prior to excavation to anchor international pre-acquisition.',
    descriptionAr:
      'سقف حجري بارز يستند إلى ثمانية أعمدة رشيقة فوق قاعدة مدرجة من الترافرتين، تم تجسيده قبل ١٨ شهراً من بدء البناء.',
    lightingNotes: {
      noon: '64° solar altitude — razor-sharp overhang shadow bisecting the limestone plinth.',
      golden: '14° Atlantic grazing angle — terracotta bounce warming the underside soffit.',
      twilight: '2700K recessed column uplights dissolving the slab edge into warm dusk.',
    },
  },
  {
    id: 'oculo-museum',
    index: '02',
    title: 'Oculo Rotunda',
    titleAr: 'قبة أوكولو المتحفية',
    location: 'Milan, Italy',
    locationAr: 'ميلانو، إيطاليا',
    typology: 'Cultural Institution',
    typologyAr: 'مؤسسة ثقافية',
    year: '2026',
    deliverable: 'Competition Film + Stills',
    deliverableAr: 'فيلم المسابقة + لقطات',
    blueprintType: 'rotunda',
    client: 'Fondazione Brera Nuova',
    area: '4,850 m²',
    elevation: '24m Open Ribbed Dome',
    description:
      'Twenty pre-stressed sandstone ribs converge toward a calibrated circular oculus, turning daylight into a moving sundial across the sculpture gallery floor.',
    descriptionAr:
      'عشرون ضلعاً من الحجر الرملي تتجمع نحو فتحة دائرية عليا تحول ضوء النهار إلى مزولة ضوئية متحركة.',
    lightingNotes: {
      noon: 'Direct zenith shaft projecting a pure ring of light onto the central rotunda stone.',
      golden: 'Raking rib shadows creating rhythmic radial bands across the acoustic perimeter.',
      twilight: 'Indirect perimeter cove glow outlining the twenty ribs against indigo sky.',
    },
  },
  {
    id: 'monolith-zurich',
    index: '03',
    title: 'Monolith Archive',
    titleAr: 'أرشيف مونوليث',
    location: 'Zurich, Switzerland',
    locationAr: 'زيورخ، سويسرا',
    typology: 'Civic & Classical Study',
    typologyAr: 'مبنى مدني ودراسة كلاسيكية',
    year: '2025',
    deliverable: 'Real-time 3D + Stills',
    deliverableAr: 'ثلاثي الأبعاد فوري + صور',
    blueprintType: 'monolith',
    client: 'Kunsthalle Limmat',
    area: '6,200 m²',
    elevation: '42m Fluted Stone Colonnade',
    description:
      'Contemporary reinterpretation of classical Ionic fluting and volute geometry in bush-hammered Swiss sandstone, showcased via real-time sunlight inspection.',
    descriptionAr:
      'إعادة قراءة معاصرة للأعمدة الأيونية المحززة بالحجر الرملي السويسري، عُرضت عبر محاكاة تفاعلية فورية للإضاءة.',
    lightingNotes: {
      noon: 'High crisp alpine light sculpting deep micro-contrast along every vertical flute.',
      golden: 'Warm copper reflection from Lake Zurich grazing the capital volutes.',
      twilight: 'Subtle linear plinth illumination anchoring the colonnade along the plaza.',
    },
  },
  {
    id: 'thermae-kyoto',
    index: '04',
    title: 'Thermae Sanctuary',
    titleAr: 'ملاذ ثيرماي',
    location: 'Kyoto, Japan',
    locationAr: 'كيوتو، اليابان',
    typology: 'Hospitality & Bathhouse',
    typologyAr: 'ضيافة وحمامات حرارية',
    year: '2025',
    deliverable: 'Brand Film + Interactive',
    deliverableAr: 'فيلم هوية + تجربة تفاعلية',
    blueprintType: 'thermae',
    client: 'Kamo Valley Estates',
    area: '2,940 m²',
    elevation: 'Stepped Timber & Basalt Courtyard',
    description:
      'Steam, dark basalt pools, and cedar colonnades choreographed in a two-minute architectural film and interactive WebGL light monograph.',
    descriptionAr:
      'البخار وأحواض البازلت الداكن وأروقة خشب الأرز في فيلم معماري وتجربة WebGL ضوئية متكاملة.',
    lightingNotes: {
      noon: 'Filtered cedar lattice casting quiet geometric bands over misting thermal water.',
      golden: 'Amber horizon shafts piercing rising steam across textured plaster walls.',
      twilight: 'Low-kelvin water caustics dancing gently across dark timber eaves.',
    },
  },
];

export const COPY = {
  en: {
    navTalk: "Let's talk",
    navLang: 'En',
    navHome: 'Home',
    navCraft: 'Craft',
    navGuild: 'Guild',
    navWorks: 'Works',
    navContact: 'Contact',
    navClose: 'close',
    heroWord1: 'BUILD',
    heroWord2: 'WITH',
    heroWord3: 'LIGHT',
    heroDesc:
      'We shape <strong>spatial stories</strong> where architecture meets <strong>digital craft</strong>, helping studios sell buildings <strong>before they exist.</strong>',
    scrollCue: 'Scroll to morph',
    craftMarquee: 'Our craft',
    guildLine1: 'OUR',
    guildLine2: 'MAKERS',
    guildLine3: 'GUILD',
    guildDesc:
      'A multidisciplinary team of <strong>designers</strong>, <strong>artists</strong> and <strong>engineers</strong>, united by a shared passion for turning ideas into immersive spatial experiences.',
    worksTitle1: 'SELECTED',
    worksTitle2: 'COMMISSIONS',
    worksSub:
      'Architectural studies shaped in <strong>light, stone and real-time code</strong> for studios across Europe and Japan.',
    inspectWork: 'Inspect study',
    contactTitle1: 'START A',
    contactTitle2: 'SPATIAL',
    contactTitle3: 'STORY',
    contactSub:
      'Have an unbuilt pavilion, museum competition, or landmark tower? Share your blueprints and let us sculpt it in light.',
    launchBrief: 'Commission a project',
    copyEmail: 'studio@litho.light',
    copiedEmail: 'Copied — studio@litho.light',
    studiosLabel: 'Studios',
    studiosList: 'Milan · Zurich · Tokyo',
    backTop: 'Back to zenith',
    rail: ['Pavilion', 'Dome', 'Column', 'Works', 'Studio'],
    clickPulseHint: 'Click light cloud to pulse',
  },
  ar: {
    navTalk: 'تواصل معنا',
    navLang: 'عربي',
    navHome: 'الرئيسية',
    navCraft: 'الحِرفة',
    navGuild: 'الفريق',
    navWorks: 'الأعمال',
    navContact: 'التواصل',
    navClose: 'إغلاق',
    heroWord1: 'نبني',
    heroWord2: 'بـ',
    heroWord3: 'الضوء',
    heroDesc:
      'نصوغ <strong>قصصاً مكانية</strong> تلتقي فيها العمارة بـ<strong>الحِرفة الرقمية</strong>، لنساعد الاستوديوهات على عرض المباني <strong>قبل أن تُشيَّد.</strong>',
    scrollCue: 'مرّر للتحوّل',
    craftMarquee: 'حِرفتنا',
    guildLine1: 'نُخبة',
    guildLine2: 'صُنّاع',
    guildLine3: 'الضوء',
    guildDesc:
      'فريق متعدد التخصصات من <strong>المصممين</strong> و<strong>الفنانين</strong> و<strong>المهندسين</strong>، يجمعهم شغف تحويل الأفكار إلى تجارب مكانية غامرة.',
    worksTitle1: 'أعمال',
    worksTitle2: 'مختارة',
    worksSub:
      'دراسات معمارية صيغت بـ<strong>الضوء والحجر والبرمجة الفورية</strong> لاستوديوهات في أوروبا واليابان.',
    inspectWork: 'استعراض الدراسة',
    contactTitle1: 'ابدأ',
    contactTitle2: 'قصتك',
    contactTitle3: 'المكانية',
    contactSub:
      'لديك مشروع معماري قيد التصميم أو مسابقة متحفية؟ شاركنا المخططات لننحتها بالضوء.',
    launchBrief: 'اطلب مشروعاً',
    copyEmail: 'studio@litho.light',
    copiedEmail: 'تم النسخ — studio@litho.light',
    studiosLabel: 'الاستوديوهات',
    studiosList: 'ميلانو · زيورخ · طوكيو',
    backTop: 'العودة للأعلى',
    rail: ['الجناح', 'القبة', 'العمود', 'الأعمال', 'الاستوديو'],
    clickPulseHint: 'انقر لإرسال موجة ضوئية',
  },
} as const;
