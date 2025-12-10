/**
 * Генератор уникальных ID
 * Использует timestamp + счетчик + случайную строку для гарантии уникальности
 */
let counter = 0;

export const generateId = () => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `${timestamp}-${++counter}-${random}`;
};

export const resetCounter = () => {
  counter = 0;
};

