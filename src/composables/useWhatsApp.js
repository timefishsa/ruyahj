// Send booking details directly to a WhatsApp number
const BUSINESS_NUMBER = '967774786786'

export function useWhatsApp() {
  function sendMessage(text, number = BUSINESS_NUMBER) {
    const encoded = encodeURIComponent(text)
    const url = `https://wa.me/${number}?text=${encoded}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function sendBooking({ billboard, mode, days, startDate, endDate, duration, dailyMinutes, total }) {
    const lines = [
      'مرحبًا رؤية للتسويق والإعلان 👋',
      'أرغب بحجز إعلان بالتفاصيل التالية:',
      '',
      `▪️ كود اللوحة: ${billboard.code}`,
      `▪️ الاسم: ${billboard.title}`,
      `▪️ الموقع: ${billboard.city} - ${billboard.street}`,
      `▪️ المقاس: ${billboard.size}`,
      `▪️ النوع: ${billboard.type}`,
    ]
    if (mode === 'standard') {
      lines.push(`▪️ عدد الأيام: ${days} يوم`)
      if (startDate) lines.push(`▪️ من: ${startDate}`)
      if (endDate) lines.push(`▪️ إلى: ${endDate}`)
    } else {
      lines.push(`▪️ مدة الفيديو: ${duration} ثانية`)
      lines.push(`▪️ دقائق العرض اليومية: ${dailyMinutes} دقيقة`)
      lines.push(`▪️ عدد الأيام: ${days} يوم`)
    }
    lines.push('', `💰 الإجمالي المتوقع: ${total.toLocaleString('ar-EG')} ر.س`)
    lines.push('شكرًا لكم.')
    sendMessage(lines.join('\n'))
  }

  return { sendMessage, sendBooking, BUSINESS_NUMBER }
}
