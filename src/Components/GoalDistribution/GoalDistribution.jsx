import { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currencyFormatter';
import './GoalDistribution.css';

/**
 * Компонент для распределения дохода на финансовые цели
 * Mission Critical функция - автоматическое распределение дохода
 */
function GoalDistribution({ show, onHide, incomeAmount, goals, onDistribute }) {
  const [distribution, setDistribution] = useState({});
  const [totalDistributed, setTotalDistributed] = useState(0);
  const [error, setError] = useState('');

  // Инициализация распределения при открытии модального окна
  useEffect(() => {
    if (show && goals.length > 0) {
      const initialDistribution = {};
      goals.forEach(goal => {
        if (!goal.completed) {
          initialDistribution[goal.id] = 0;
        }
      });
      setDistribution(initialDistribution);
      setTotalDistributed(0);
      setError('');
    }
  }, [show, goals]);

  // Вычисляем общую распределенную сумму
  useEffect(() => {
    const total = Object.values(distribution).reduce((sum, amount) => sum + amount, 0);
    setTotalDistributed(total);
  }, [distribution]);

  const handleAmountChange = (goalId, amount) => {
    const numAmount = Number(amount) || 0;
    setDistribution(prev => ({
      ...prev,
      [goalId]: numAmount
    }));
  };

  const handlePercentageChange = (goalId, percentage) => {
    const amount = Math.round((incomeAmount * percentage) / 100);
    handleAmountChange(goalId, amount);
  };

  const handleQuickDistribute = (percentage) => {
    const newDistribution = {};
    const activeGoals = goals.filter(g => !g.completed);
    
    if (activeGoals.length === 0) {
      setError('Нет активных целей для распределения');
      return;
    }

    const amountPerGoal = Math.round((incomeAmount * percentage) / activeGoals.length);
    
    activeGoals.forEach(goal => {
      newDistribution[goal.id] = amountPerGoal;
    });

    setDistribution(newDistribution);
  };

  const handleSubmit = () => {
    if (totalDistributed > incomeAmount) {
      setError(`Распределено ${formatCurrency(totalDistributed)}, но доход только ${formatCurrency(incomeAmount)}`);
      return;
    }

    if (totalDistributed === 0) {
      setError('Распределите хотя бы часть дохода на цели');
      return;
    }

    // Вызываем callback с распределением
    onDistribute(distribution);
    onHide();
  };

  const activeGoals = goals.filter(g => !g.completed);
  const remaining = incomeAmount - totalDistributed;

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          💰 Распределить доход на цели
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="goal-distribution-summary">
          <h5>Доход: {formatCurrency(incomeAmount)}</h5>
          <p className={remaining >= 0 ? 'summary-positive' : 'summary-negative'}>
            Распределено: {formatCurrency(totalDistributed)} | 
            Остаток: {formatCurrency(remaining)}
          </p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* Быстрое распределение */}
        {activeGoals.length > 0 && (
          <div className="quick-distribute">
            <p>Быстрое распределение:</p>
            <div className="quick-distribute-buttons">
              <Button variant="outline-primary" size="sm" onClick={() => handleQuickDistribute(10)}>
                10% ({formatCurrency(incomeAmount * 0.1)})
              </Button>
              <Button variant="outline-primary" size="sm" onClick={() => handleQuickDistribute(20)}>
                20% ({formatCurrency(incomeAmount * 0.2)})
              </Button>
              <Button variant="outline-primary" size="sm" onClick={() => handleQuickDistribute(30)}>
                30% ({formatCurrency(incomeAmount * 0.3)})
              </Button>
              <Button variant="outline-primary" size="sm" onClick={() => handleQuickDistribute(50)}>
                50% ({formatCurrency(incomeAmount * 0.5)})
              </Button>
            </div>
          </div>
        )}

        {/* Список целей */}
        {activeGoals.length === 0 ? (
          <Alert variant="info">
            У вас нет активных финансовых целей. Создайте цель на странице "Планы".
          </Alert>
        ) : (
          <div>
            <h6 className="goal-distribution-section-title">Распределение по целям:</h6>
            {activeGoals.map(goal => {
              const amount = distribution[goal.id] || 0;
              const percentage = incomeAmount > 0 ? Math.round((amount / incomeAmount) * 100) : 0;
              const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
              
              return (
                <div key={goal.id} className="goal-distribution-item">
                  <div className="goal-distribution-item-header">
                    <div>
                      <div className="goal-distribution-item-title">{goal.title}</div>
                      <div className="goal-distribution-item-progress">
                        Прогресс: {progress.toFixed(1)}% | 
                        Текущая сумма: {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                      </div>
                    </div>
                    <div className="goal-distribution-item-amount">
                      {formatCurrency(amount)} ({percentage}%)
                    </div>
                  </div>
                  
                  <div className="goal-distribution-item-inputs">
                    <Form.Control
                      type="number"
                      placeholder="Сумма"
                      value={amount || ''}
                      onChange={(e) => handleAmountChange(goal.id, e.target.value)}
                      min="0"
                      step="100"
                    />
                    <Form.Control
                      type="number"
                      placeholder="%"
                      value={percentage || ''}
                      onChange={(e) => handlePercentageChange(goal.id, e.target.value)}
                      min="0"
                      max="100"
                      step="1"
                      className="percentage-input"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Отмена
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSubmit}
          disabled={totalDistributed === 0 || totalDistributed > incomeAmount}
        >
          Распределить {formatCurrency(totalDistributed)}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default GoalDistribution;
