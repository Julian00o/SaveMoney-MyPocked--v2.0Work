/**
 * Форматирование валюты
 */

export const CURRENCY = {
  symbol: '₽',
  code: 'RUB',
  name: 'Рубли'
};

/**
 * Форматирует сумму в валюту
 * @param {number} amount - Сумма
 * @param {string} currency - Символ валюты (по умолчанию ₽)
 * @returns {string} Отформатированная строка
 */
export const formatCurrency = (amount, currency = CURRENCY.symbol) => {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return `0 ${currency}`;
  }
  
  return `${amount.toLocaleString('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })} ${currency}`;
};

/**
 * Форматирует сумму без символа валюты
 */
export const formatAmount = (amount) => {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '0';
  }
  
  return amount.toLocaleString('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};

