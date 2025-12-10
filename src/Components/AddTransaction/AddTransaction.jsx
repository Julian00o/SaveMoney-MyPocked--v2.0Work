import { useState } from "react";
import { Alert } from "react-bootstrap";
import { generateId } from "../../utils/idGenerator";
import { getTodayDate } from "../../utils/dateFormatter";
import { getCategories, autoCategorize } from "../../utils/categories";
import "./AddTransaction.css";

function AddTransaction({ onAdd, onError }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  // Обновляем категорию при изменении типа или названия
  const handleTypeChange = (newType) => {
    setType(newType);
    const categories = getCategories(newType);
    setCategory(categories[0]); // Устанавливаем первую категорию по умолчанию
  };

  const handleTitleChange = (newTitle) => {
    setTitle(newTitle);
    // Автоматически определяем категорию при вводе названия
    if (newTitle && !category) {
      const autoCategory = autoCategorize(newTitle, type);
      setCategory(autoCategory);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title || !amount) {
      return; // проверка на пустые поля
    }

    if (Number(amount) <= 0) {
      setError('Сумма должна быть положительной');
      setTimeout(() => setError(''), 3000);
      return;
    }
    
    setError(''); // Очищаем ошибку при успешной валидации

    // Автоматически определяем категорию, если не выбрана
    const finalCategory = category || autoCategorize(title, type);

    const newTransaction = {
      id: generateId(),
      title: title.trim(),
      amount: Number(amount),
      type,
      category: finalCategory,
      date: getTodayDate()
    };

    onAdd(newTransaction);

    // очистка формы
    setTitle("");
    setAmount("");
    setType("income");
    const categories = getCategories("income");
    setCategory(categories[0]);
  };

  const categories = getCategories(type);

  return (
    <>
      {error && (
        <Alert variant="danger" className="add-transaction-error" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      <form className="addTransactionForm" onSubmit={handleSubmit}>
      <select 
        value={type} 
        onChange={(e) => handleTypeChange(e.target.value)}
        className="transaction-type-select"
        aria-label="Тип транзакции"
      >
        <option value="income">Доход</option>
        <option value="expense">Расход</option>
      </select>
      
      <input
        type="text"
        placeholder="Название транзакции"
        value={title}
        onChange={(e) => handleTitleChange(e.target.value)}
        required
        aria-label="Название транзакции"
        autoComplete="off"
      />
      
      <input
        type="number"
        placeholder="Сумма"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        min="0.01"
        step="0.01"
        required
        aria-label="Сумма транзакции"
        inputMode="decimal"
      />
      
      <select 
        value={category} 
        onChange={(e) => setCategory(e.target.value)}
        className="category-select"
        aria-label="Категория транзакции"
      >
        {categories.map(cat => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>
      
      <button type="submit" aria-label="Добавить транзакцию">Добавить</button>
    </form>
    </>
  );
}

export default AddTransaction;
