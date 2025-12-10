/**
 * Форматирование дат
 */

/**
 * Форматирует дату в формат DD.MM.YYYY
 * @param {string|Date} date - Дата
 * @returns {string} Отформатированная дата
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

/**
 * Форматирует дату в формат YYYY-MM-DD для input[type="date"]
 */
export const formatDateInput = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  return d.toISOString().split('T')[0];
};

/**
 * Получает текущую дату в формате YYYY-MM-DD
 */
export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Вычисляет количество дней между двумя датами
 */
export const getDaysBetween = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diff = d2 - d1;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/**
 * Вычисляет количество дней до даты
 */
export const getDaysUntil = (date) => {
  const now = new Date();
  const target = new Date(date);
  const diff = target - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

