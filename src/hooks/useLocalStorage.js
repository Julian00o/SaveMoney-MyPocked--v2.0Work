import { useState, useEffect } from 'react';

/**
 * Кастомный хук для работы с localStorage
 * Обрабатывает ошибки и предоставляет безопасный интерфейс
 * 
 * @param {string} key - Ключ в localStorage
 * @param {any} initialValue - Начальное значение
 * @returns {[any, function]} [storedValue, setValue]
 */
function useLocalStorage(key, initialValue) {
  // Состояние для хранения значения
  const [storedValue, setStoredValue] = useState(() => {
    try {
      // Получаем значение из localStorage
      const item = window.localStorage.getItem(key);
      // Парсим сохраненный JSON или возвращаем initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      // Если ошибка, возвращаем initialValue
      console.error(`Ошибка загрузки данных из localStorage (${key}):`, error);
      return initialValue;
    }
  });

  // Функция для обновления значения
  const setValue = (value) => {
    try {
      // Разрешаем значение быть функцией, чтобы иметь тот же API, что и useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      // Сохраняем состояние
      setStoredValue(valueToStore);
      // Сохраняем в localStorage
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      // Обрабатываем ошибки
      console.error(`Ошибка сохранения данных в localStorage (${key}):`, error);
    }
  };

  return [storedValue, setValue];
}

export default useLocalStorage;

