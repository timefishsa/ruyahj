// Sponsored ads, design services, and marketing platforms

export const sponsoredAds = [
  {
    id: 'spo-1',
    code: '20011',
    title: 'ارتقِ بعلامتك التجارية',
    subtitle: 'إعلاناتك تصل لأكبر شريحة',
    cta: 'اعرف المزيد',
    media: { type: 'image', src: 'https://images.unsplash.com/photo-1542744095-291d1f67b221?w=900&q=80' },
    link: { type: 'internal', value: '/billboards' },
    order: 1,
    visible: true,
    tag: 'إعلان ممول',
  },
  {
    id: 'spo-2',
    code: '20012',
    title: 'حملات تيك توك',
    subtitle: 'انتشار واسع لجمهور مستهدف',
    cta: 'احجز الآن',
    media: { type: 'image', src: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=900&q=80' },
    link: { type: 'whatsapp', value: '967774786786' },
    order: 2,
    visible: true,
    tag: 'حملة جديدة',
  },
  {
    id: 'spo-3',
    code: '20013',
    title: 'تصميم هوية بصرية',
    subtitle: 'هوية احترافية لعلامتك',
    cta: 'تواصل معنا',
    media: { type: 'image', src: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=900&q=80' },
    link: { type: 'internal', value: '/designs' },
    order: 3,
    visible: true,
    tag: 'مميز',
  },
]

export const sliderConfig = {
  autoplayMs: 4500,
  showDots: true,
  swipe: true,
}

export const homeServices = [
  { id: 'svc-bb', code: '30001', title: 'اللوحات', icon: 'billboard', to: '/billboards' },
  { id: 'svc-dz', code: '30002', title: 'التصاميم والإبداع', icon: 'design', to: '/designs' },
  { id: 'svc-mk', code: '30003', title: 'الترويج والإعلان', icon: 'megaphone', to: '/marketing' },
  { id: 'svc-ab', code: '30004', title: 'من نحن', icon: 'team', to: '/about' },
]

export const designCategories = ['الكل', 'هوية بصرية', 'موشن', 'تصميم سوشيال', 'موشن جرافيك']

export const designs = [
  {
    id: 'd-1',
    code: '40001',
    title: 'تصميم سوشيال ميديا',
    category: 'تصميم سوشيال',
    fromPrice: 150,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1611926653458-09294b3142bf?w=600&q=80',
    isVideo: false,
  },
  {
    id: 'd-2',
    code: '40002',
    title: 'موشن جرافيك',
    category: 'موشن',
    fromPrice: 300,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80',
    isVideo: true,
  },
  {
    id: 'd-3',
    code: '40003',
    title: 'مونتاج فيديو احترافي',
    category: 'موشن',
    fromPrice: 250,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&q=80',
    isVideo: true,
  },
  {
    id: 'd-4',
    code: '40004',
    title: 'هوية بصرية',
    category: 'هوية بصرية',
    fromPrice: 400,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?w=600&q=80',
    isVideo: false,
  },
  {
    id: 'd-5',
    code: '40005',
    title: 'تصميم إعلانات',
    category: 'تصميم سوشيال',
    fromPrice: 180,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1626785774625-0b1c2c4eab67?w=600&q=80',
    isVideo: false,
  },
  {
    id: 'd-6',
    code: '40006',
    title: 'إنترو احترافي',
    category: 'موشن جرافيك',
    fromPrice: 350,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&q=80',
    isVideo: true,
  },
]

export const marketingCategories = ['الكل', 'فيسبوك', 'تيك توك', 'سناب شات', 'انستقرام']

export const marketingServices = [
  {
    id: 'm-1',
    code: '50001',
    title: 'إعلانات فيسبوك',
    subtitle: 'استهداف عملائك بدقة وحقق أفضل النتائج',
    fromPrice: 300,
    rating: 4.8,
    platform: 'facebook',
    color: '#1877F2',
  },
  {
    id: 'm-2',
    code: '50002',
    title: 'إعلانات تيك توك',
    subtitle: 'حملات إعلانية تحقق انتشار واسع',
    fromPrice: 350,
    rating: 4.9,
    platform: 'tiktok',
    color: '#000000',
  },
  {
    id: 'm-3',
    code: '50003',
    title: 'إعلانات سناب شات',
    subtitle: 'وصول سريع لجمهورك المستهدف',
    fromPrice: 280,
    rating: 4.7,
    platform: 'snapchat',
    color: '#FFFC00',
  },
  {
    id: 'm-4',
    code: '50004',
    title: 'إعلانات انستقرام',
    subtitle: 'زيادة التفاعل والمتابعين والمبيعات',
    fromPrice: 300,
    rating: 4.8,
    platform: 'instagram',
    color: '#E1306C',
  },
  {
    id: 'm-5',
    code: '50005',
    title: 'إعلانات جوجل ماب',
    subtitle: 'ظهور نشاطك في خرائط جوجل',
    fromPrice: 250,
    rating: 4.6,
    platform: 'maps',
    color: '#4285F4',
  },
]

export const company = {
  name: 'رؤية',
  fullName: 'رؤية للتسويق والإعلان',
  intro:
    'نحن في رؤية للتسويق والإعلان نقدم حلولاً إبداعية متكاملة للترويج لعلامتك التجارية والوصول إلى جمهورك المستهدف بأحدث الاستراتيجيات والأدوات الرقمية.',
  vision:
    'أن نكون الخيار الأول في مجال التسويق والإعلانات في اليمن والوطن العربي.',
  mission:
    'تقديم خدمات تسويقية مبتكرة وفعّالة تساعد عملاءنا على تحقيق أهدافهم وبناء علامات تجارية قوية.',
  stats: [
    { label: 'عميل', value: '500+', icon: 'users' },
    { label: 'مشروع', value: '1200+', icon: 'briefcase' },
    { label: 'موظف', value: '50+', icon: 'team' },
    { label: 'سنوات خبرة', value: '8', icon: 'calendar' },
  ],
  values: [
    { title: 'الإبداع', desc: 'نبتكر حلولاً إبداعية تميز علامتك' },
    { title: 'الجودة', desc: 'نلتزم بأعلى معايير الجودة' },
    { title: 'الالتزام', desc: 'نلتزم بالمواعيد والجودة' },
    { title: 'الشفافية', desc: 'نتعامل بشفافية ووضوح' },
  ],
  whatsapp: '967774786786',
  social: [
    { id: 'wa', label: 'واتساب', href: 'https://wa.me/967774786786' },
    { id: 'ig', label: 'انستقرام', href: '#' },
    { id: 'tt', label: 'تيك توك', href: '#' },
    { id: 'fb', label: 'فيسبوك', href: '#' },
  ],
}
