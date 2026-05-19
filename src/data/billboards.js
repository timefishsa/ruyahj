// Reusable, admin-ready mock data for billboards
// Each billboard has a 5-digit public code, manual featured flag, visibility, and priority.

export const cities = ['الكل', 'صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب']
export const boardTypes = ['الكل', 'LED', 'عادية', 'فيديو', 'جسر', 'مول']
export const availabilities = [
  { value: 'available', label: 'متاح', color: 'royal' },
  { value: 'booked', label: 'محجوز', color: 'rose' },
  { value: 'soon', label: 'متاح قريبًا', color: 'amber' },
  { value: 'maintenance', label: 'صيانة', color: 'slate' },
]
export const sizes = ['الكل', '8×3', '6×2', '5×10', '4×8', '8×20', '10×20']
export const priceTiers = [
  { value: 'economy', label: 'اقتصادي' },
  { value: 'mid', label: 'متوسط' },
  { value: 'premium', label: 'مميزة' },
  { value: 'luxury', label: 'فاخر' },
]

export const billboards = [
  {
    id: 1,
    code: '10234',
    title: 'جسر الستين الجنوبي',
    city: 'صنعاء',
    street: 'جوار الجامعة',
    size: '8×16 م',
    type: 'LED',
    rating: 4.8,
    price: 12000,
    status: 'available',
    featured: true,
    priority: 1,
    visible: true,
    image: 'https://images.unsplash.com/photo-1567446537708-ac4aa75c9c28?w=800&q=80',
    isLED: true,
  },
  {
    id: 2,
    code: '10235',
    title: 'شارع الزبيري',
    city: 'صنعاء',
    street: 'أمام حدة مول',
    size: '6×12 م',
    type: 'عادية',
    rating: 4.7,
    price: 9500,
    status: 'available',
    featured: true,
    priority: 2,
    visible: true,
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&q=80',
    isLED: false,
  },
  {
    id: 3,
    code: '10236',
    title: 'تقاطع حدة',
    city: 'صنعاء',
    street: 'خط الستين',
    size: '8×16 م',
    type: 'LED',
    rating: 4.6,
    price: 11500,
    status: 'available',
    featured: false,
    priority: 3,
    visible: true,
    image: 'https://images.unsplash.com/photo-1542395765-761de4ee9696?w=800&q=80',
    isLED: true,
  },
  {
    id: 4,
    code: '10237',
    title: 'شارع 22 مايو',
    city: 'عدن',
    street: 'خور مكسر',
    size: '5×10 م',
    type: 'عادية',
    rating: 4.5,
    price: 7000,
    status: 'available',
    featured: false,
    priority: 4,
    visible: true,
    image: 'https://images.unsplash.com/photo-1604871000636-074fa5117945?w=800&q=80',
    isLED: false,
  },
  {
    id: 5,
    code: '10238',
    title: 'جسر عمران',
    city: 'عمران',
    street: 'المدخل الغربي',
    size: '6×10 م',
    type: 'عادية',
    rating: 4.3,
    price: 6500,
    status: 'booked',
    featured: false,
    priority: 5,
    visible: true,
    image: 'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=800&q=80',
    isLED: false,
  },
  {
    id: 6,
    code: '10239',
    title: 'تعز - شارع جمال',
    city: 'تعز',
    street: 'حول دوار الحوبان',
    size: '5×10 م',
    type: 'LED',
    rating: 5.0,
    price: 13000,
    status: 'available',
    featured: false,
    priority: 6,
    visible: true,
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&q=80',
    isLED: true,
  },
]

// Auto-featured rule: 5-star ratings get auto-featured too.
export function getFeaturedBillboards(list = billboards) {
  return list
    .filter((b) => b.visible)
    .filter((b) => b.featured || b.rating >= 5)
    .sort((a, b) => (a.priority || 999) - (b.priority || 999))
}

export function statusMeta(status) {
  return availabilities.find((a) => a.value === status) || availabilities[0]
}
