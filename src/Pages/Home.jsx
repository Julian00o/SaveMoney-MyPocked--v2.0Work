import { useState, useEffect } from 'react';
import { Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import useLocalStorage from '../hooks/useLocalStorage';
import Lobby from '../Components/Lobby/Lobby.jsx';
import AddTransaction from '../Components/AddTransaction/AddTransaction.jsx';
import ConfirmDialog from '../Components/ConfirmDialog/ConfirmDialog.jsx';
import { formatCurrency } from '../utils/currencyFormatter';
import './Home.css';

function Home() {
  const navigate = useNavigate();
  
  // Используем хук с пустым массивом по умолчанию
  const [transactions, setTransactions] = useLocalStorage('transactions', []);
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Начинаем с true
  const [newTransactionId, setNewTransactionId] = useState(null);
  const [deleteAnimationId, setDeleteAnimationId] = useState(null);

  // Инициализация начальных данных
  useEffect(() => {
    console.log('Home mounted, transactions from localStorage:', transactions);
    
    // Если transactions не массив, сбрасываем
    if (!Array.isArray(transactions)) {
      console.log('Invalid transactions data, resetting to empty array');
      setTransactions([]);
    }
    
    // Завершаем загрузку после проверки
    setIsLoading(false);
    
    // Очищаем анимацию при размонтировании
    return () => {
      setNewTransactionId(null);
      setDeleteAnimationId(null);
    };
  }, []); // Пустой массив зависимостей - только при монтировании

  const handleAddTransaction = (transaction) => {
    console.log('Adding transaction:', transaction);
    
    const newTransaction = {
      ...transaction,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Более уникальный ID
      date: new Date().toISOString().split("T")[0]
    };
    
    // Добавляем новую транзакцию в начало массива
    setTransactions(prevTransactions => [newTransaction, ...prevTransactions]);
    setNewTransactionId(newTransaction.id);
    
    // Показываем сообщение об успехе
    const message = transaction.type === 'income' 
      ? `Доход "${transaction.title}" добавлен!` 
      : `Расход "${transaction.title}" добавлен!`;
    
    setSuccessMessage(message);
    setShowSuccessToast(true);
    
    // Скрываем уведомление через 3 секунды
    const timer = setTimeout(() => {
      setShowSuccessToast(false);
      setNewTransactionId(null);
    }, 3000);
    
    return () => clearTimeout(timer);
  };

  const handleDeleteClick = (id) => {
    console.log('Delete clicked for ID:', id);
    const transaction = transactions.find(t => t.id === id);
    
    if (transaction) {
      setTransactionToDelete({ 
        id, 
        title: transaction.title || 'транзакцию',
        amount: transaction.amount || 0
      });
      setShowDeleteConfirm(true);
      setDeleteAnimationId(id);
    }
  };

  const handleDeleteConfirm = () => {
    if (transactionToDelete) {
      console.log('Deleting transaction:', transactionToDelete);
      
      // Удаляем транзакцию
      setTransactions(prevTransactions => 
        prevTransactions.filter(t => t.id !== transactionToDelete.id)
      );
      
      setSuccessMessage(`Транзакция "${transactionToDelete.title}" удалена!`);
      setShowSuccessToast(true);
      
      // Скрываем уведомление через 3 секунды
      setTimeout(() => setShowSuccessToast(false), 3000);
    }
    
    // Сбрасываем состояние
    setShowDeleteConfirm(false);
    setTransactionToDelete(null);
    setDeleteAnimationId(null);
  };

  const handleDeleteCancel = () => {
    console.log('Delete cancelled');
    setShowDeleteConfirm(false);
    setTransactionToDelete(null);
    setDeleteAnimationId(null);
  };

  const goToHome = () => {
    navigate('/');
  };

  // Рассчитываем статистику
  const totalIncome = transactions.reduce((sum, t) => 
    t.type === "income" ? sum + (t.amount || 0) : sum, 0);
  
  const totalExpense = transactions.reduce((sum, t) => 
    t.type === "expense" ? sum + (t.amount || 0) : sum, 0);
  
  const balance = totalIncome - totalExpense;

  // Функция для очистки всех транзакций (опционально)
  const handleClearAllTransactions = () => {
    if (window.confirm('Вы уверены, что хотите удалить ВСЕ транзакции? Это действие нельзя отменить.')) {
      setTransactions([]);
      setSuccessMessage('Все транзакции удалены!');
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    }
  };

  return (
    <div className="homeContainer">
      {/* Отладочная информация (только в development) */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{ 
          position: 'fixed', 
          bottom: 10, 
          right: 10, 
          background: 'rgba(0,0,0,0.8)', 
          color: 'white', 
          padding: 10,
          borderRadius: 5,
          fontSize: '12px',
          zIndex: 9999
        }}>
          Транзакций: {transactions.length}
        </div>
      )}

      {/* Индикатор загрузки */}
      {isLoading ? (
        <div className="loading-indicator active">
          <div className="loading-spinner"></div>
          <p className="loading-text">Загрузка данных...</p>
        </div>
      ) : (
        <>
          {/* Уведомление об успехе */}
          {showSuccessToast && (
            <Alert 
              variant="success" 
              className="success-toast"
              onClose={() => setShowSuccessToast(false)} 
              dismissible
            >
              <div className="toast-content">
                <span className="toast-icon">✅</span>
                <span className="toast-message">{successMessage}</span>
              </div>
            </Alert>
          )}

          {/* Кнопка на главную */}
          <button 
            className="home-back-btn"
            onClick={goToHome}
            title="На главную"
          >
            <span className="home-back-icon">🏠</span>
            <span className="home-back-text">Главная</span>
          </button>

          {/* Баланс */}
          <div className="main-balance-section">
            <div className="main-balance-card">
              <div className="balance-header">
                <span className="balance-icon">💰</span>
                <h2 className="balance-title">Общий баланс</h2>
              </div>
              <div className={`balance-main-amount ${balance >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(balance)}
              </div>
              <div className="balance-details">
                <div className="balance-detail income-detail">
                  <span className="detail-label">Доходы</span>
                  <span className="detail-amount income">+{formatCurrency(totalIncome)}</span>
                </div>
                <div className="balance-detail expense-detail">
                  <span className="detail-label">Расходы</span>
                  <span className="detail-amount expense">-{formatCurrency(totalExpense)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Форма добавления транзакций */}
          <div className="section add-transaction-section">
            <h3 className="section-title">➕ Добавить транзакцию</h3>
            <AddTransaction onAdd={handleAddTransaction} />
          </div>

          {/* История транзакций */}
          <div className="section lobby-section">
            <div className="lobby-header">
              <h3 className="section-title">📋 История операций</h3>
              {transactions.length > 0 && (
                <div className="transactions-info">
                  <div className="transactions-count">
                    Всего: {transactions.length}
                  </div>
                  <button 
                    className="clear-all-btn"
                    onClick={handleClearAllTransactions}
                    title="Удалить все транзакции"
                  >
                    Очистить всё
                  </button>
                </div>
              )}
            </div>
            
            {transactions.length === 0 ? (
              <div className="empty-transactions">
                <div className="empty-icon">📭</div>
                <h4 className="empty-title">Транзакций пока нет</h4>
                <p className="empty-text">
                  Добавьте свою первую транзакцию, используя форму выше
                </p>
                <div className="empty-hint">
                  <span className="hint-icon">💡</span>
                  <span>Примеры: зарплата, покупки, переводы</span>
                </div>
              </div>
            ) : (
              <Lobby 
                data={transactions}
                onDelete={handleDeleteClick}
                newTransactionId={newTransactionId}
                deletingTransactionId={deleteAnimationId}
              />
            )}
          </div>
        </>
      )}

      {/* Модальное окно удаления */}
      <ConfirmDialog
        show={showDeleteConfirm}
        onHide={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Удалить транзакцию?"
        message={
          <div>
            <p>Вы уверены, что хотите удалить транзакцию <strong>"{transactionToDelete?.title}"</strong>?</p>
            <p style={{ 
              fontSize: '1.2rem', 
              fontWeight: 'bold',
              margin: '10px 0',
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '5px'
            }}>
              Сумма: {formatCurrency(transactionToDelete?.amount || 0)}
            </p>
          </div>
        }
        confirmText="Удалить"
      />
    </div>
  );
}

export default Home;