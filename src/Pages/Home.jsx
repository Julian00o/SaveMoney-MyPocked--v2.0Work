import { useState, useEffect } from 'react';
import { Alert } from 'react-bootstrap';
import useLocalStorage from '../hooks/useLocalStorage';
import Lobby from '../Components/Lobby/Lobby.jsx';
import AddTransaction from '../Components/AddTransaction/AddTransaction.jsx';
import GoalDistribution from '../Components/GoalDistribution/GoalDistribution.jsx';
import Recommendations from '../Components/Recommendations/Recommendations.jsx';
import ConfirmDialog from '../Components/ConfirmDialog/ConfirmDialog.jsx';
import { formatCurrency, CURRENCY } from '../utils/currencyFormatter';
import './Home.css';

function Home() {
  const [transactions, setTransactions] = useLocalStorage('transactions', []);
  const [goals, setGoals] = useLocalStorage('financialGoals', []);
  const [budgets] = useLocalStorage('budgets', []);
  const [showGoalDistribution, setShowGoalDistribution] = useState(false);
  const [pendingIncome, setPendingIncome] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Инициализация с примерами транзакций, если данных нет
  useEffect(() => {
    if (transactions.length === 0) {
      const mockTransactions = [
        { 
          id: '1', 
          title: "Еда", 
          amount: 300, 
          type: "expense", 
          category: "Продукты",
          date: new Date().toISOString().split("T")[0] 
        },
        { 
          id: '2', 
          title: "Зарплата", 
          amount: 20000, 
          type: "income", 
          category: "Зарплата",
          date: new Date().toISOString().split("T")[0] 
        }
      ];
      setTransactions(mockTransactions);
    }
  }, []);

  const handleAddTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      // ID уже сгенерирован в AddTransaction компоненте
    };
    
    setTransactions(prev => [newTransaction, ...prev]);
    
    // Показываем уведомление об успехе
    setSuccessMessage(
      transaction.type === 'income' 
        ? `Доход "${transaction.title}" добавлен!` 
        : `Расход "${transaction.title}" добавлен!`
    );
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);

    // Если это доход, предлагаем распределить на цели
    if (transaction.type === 'income' && goals.length > 0) {
      const activeGoals = goals.filter(g => !g.completed);
      if (activeGoals.length > 0) {
        setPendingIncome(transaction);
        setShowGoalDistribution(true);
      }
    }
  };

  const handleDistributeToGoals = (distribution) => {
    // Обновляем цели с распределенными суммами
    setGoals(prev => prev.map(goal => {
      const amount = distribution[goal.id] || 0;
      if (amount > 0) {
        const newAmount = goal.currentAmount + amount;
        return {
          ...goal,
          currentAmount: newAmount,
          completed: newAmount >= goal.targetAmount
        };
      }
      return goal;
    }));

    // Можно также создать транзакции для отслеживания распределения
    // Это опционально, но полезно для истории
  };

  const handleDeleteClick = (id) => {
    const transaction = transactions.find(t => t.id === id);
    setTransactionToDelete({ id, title: transaction?.title || 'транзакцию' });
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    if (transactionToDelete) {
      setTransactions(prev => prev.filter(transaction => transaction.id !== transactionToDelete.id));
      setTransactionToDelete(null);
    }
    setShowDeleteConfirm(false);
  };

  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <div className="homeContainer">
      {/* Уведомление об успехе */}
      {showSuccessToast && (
        <Alert 
          variant="success" 
          className="success-toast"
          onClose={() => setShowSuccessToast(false)} 
          dismissible
        >
          ✅ {successMessage}
        </Alert>
      )}

      <div className="summary">
        <div className="balanceBox">
          <p>Баланс:</p>
          <h2>{formatCurrency(balance)}</h2>
        </div>
        <div className="totalsBox">
          <p>Доходы: <span className="income">{formatCurrency(totalIncome)}</span></p>
          <p>Расходы: <span className="expense">{formatCurrency(totalExpense)}</span></p>
        </div>
      </div>

      <AddTransaction onAdd={handleAddTransaction} />
      
      {/* Умные рекомендации */}
      <Recommendations 
        transactions={transactions}
        goals={goals}
        budgets={budgets}
      />
      
      {pendingIncome && (
        <GoalDistribution
          show={showGoalDistribution}
          onHide={() => {
            setShowGoalDistribution(false);
            setPendingIncome(null);
          }}
          incomeAmount={pendingIncome.amount}
          goals={goals}
          onDistribute={handleDistributeToGoals}
        />
      )}
      
      <Lobby 
        data={transactions} 
        onDelete={handleDeleteClick} 
      />

      {/* Модальное окно подтверждения удаления */}
      <ConfirmDialog
        show={showDeleteConfirm}
        onHide={() => {
          setShowDeleteConfirm(false);
          setTransactionToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Удалить транзакцию?"
        message={`Вы уверены, что хотите удалить транзакцию "${transactionToDelete?.title}"? Это действие нельзя отменить.`}
        confirmText="Удалить"
        variant="danger"
      />
    </div>
  );
}

export default Home;
