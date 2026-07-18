const translations = {
  en: {
    greeting: 'Hello there',
    welcome: 'Your productivity system is ready to grow from zero.',
    emptyTasks: 'No tasks yet. Capture your first meaningful step.',
    emptyActivity: 'No activity yet. Your momentum will appear here.',
    emptyReports: 'No reports yet. Complete tasks to generate your first snapshot.'
  },
  ar: {
    greeting: 'مرحبًا',
    welcome: 'نظام الإنتاجية جاهز للنمو من الصفر.',
    emptyTasks: 'لا توجد مهام بعد. سجّل أول خطوة ذات معنى.',
    emptyActivity: 'لا توجد أنشطة بعد. ستظهر حركتك هنا.',
    emptyReports: 'لا توجد تقارير بعد. أكمل المهام لإنشاء أول snapshot.'
  }
};

export function getText(key, lang = 'en') {
  return translations[lang]?.[key] || translations.en[key];
}

export function initLanguage() {
  const state = JSON.parse(localStorage.getItem('nuvio-data') || '{}');
  document.documentElement.lang = state?.settings?.language || 'en';
}
