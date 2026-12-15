import type { AppLocale } from '@/src/contexts/LocaleContext';

// Translate saved notifications at display time so language changes also affect history.
export function localizeStudyNotification<T extends { title: string; body: string; type: string }>(item: T, locale: AppLocale): T {
  if (locale === 'en') return item;
  const uz = locale === 'uz';
  if (item.type === 'streak' && item.title === 'Daily progress check') {
    const days = item.body.match(/^Current streak: (\d+)\./)?.[1];
    if (days) return {
      ...item,
      title: uz ? 'Kunlik natijalar' : 'Итоги дня',
      body: uz ? `Ketma-ket o‘qilgan kunlar soni — ${days}. Bugun ham bir marta diqqat bilan shug‘ullaning.`
        : `Дней подряд — ${days}. Проведите одну фокус-сессию, чтобы сохранить темп.`,
    };
  }
  if (item.type === 'reminder' && item.title === 'Study reminder') {
    const minutes = item.body.match(/^Your daily target is (\d+) minutes\./)?.[1];
    if (minutes) return {
      ...item,
      title: uz ? 'Dars eslatmasi' : 'Напоминание об учёбе',
      body: uz ? `Kunlik maqsadingiz — ${minutes} daqiqa. Bugun bitta mashg‘ulot rejalashtiring.`
        : `Ваша цель на день — ${minutes} мин. Запланируйте одно занятие на сегодня.`,
    };
  }
  if (item.type === 'review' && item.title === 'Deck reviews due') {
    const count = item.body.match(/^(\d+) flashcards/)?.[1];
    if (count) return {
      ...item,
      title: uz ? 'Takrorlash vaqti' : 'Время повторения',
      body: uz ? `Takrorlash uchun ${count} ta kartochka tayyor.` : `Карточек для повторения — ${count}.`,
    };
  }
  if (item.type === 'ai' && item.title === 'Noviq Tutor upgraded') return {
    ...item,
    title: uz ? 'Noviq Tutor yangilandi' : 'Noviq Tutor обновлён',
    body: uz ? 'Tutor endi imtihon maqsadlaringiz, suhbat tarixi, rasmlar va PDF, DOCX yoki TXT fayllar asosida maslahat beradi.'
      : 'Tutor учитывает цели на экзамене, историю чата, изображения и файлы PDF, DOCX и TXT.',
  };
  if (item.type === 'system' && item.title === 'Notebook Engine is live') return {
    ...item,
    title: uz ? 'Daftar yangilandi' : 'Обновление блокнота',
    body: uz ? 'Daftar manbalaringiz asosida mashqlar, kartochkalar va bilim xaritalarini tuzadi hamda imtihondagi keng tarqalgan xatolarni ko‘rsatadi.'
      : 'Блокнот создаёт упражнения, карточки и карты знаний по вашим материалам и показывает типичные ошибки на экзамене.',
  };
  if (item.type === 'system' && item.title === 'Push notifications enabled') return {
    ...item,
    title: uz ? 'Bildirishnomalar yoqildi' : 'Уведомления включены',
    body: uz ? 'Noviq endi brauzerda eslatmalar va o‘qishga oid yangiliklarni ko‘rsatadi.'
      : 'Теперь Noviq может показывать напоминания и учебные новости в браузере.',
  };
  return item;
}
