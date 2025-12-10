import { useState, useEffect } from 'react';
import { Card, Button, Form } from 'react-bootstrap';
import './NotesPanel.css';

function NotesPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [activeCalculator, setActiveCalculator] = useState(null);
  
  // Состояния калькуляторов
  const [savings, setSavings] = useState({ monthlyAmount: 10000, months: 12, interestRate: 8 });
  const [loan, setLoan] = useState({ amount: 500000, term: 36, interestRate: 12 });
  const [investment, setInvestment] = useState({ initialAmount: 100000, monthlyContribution: 10000, years: 10, returnRate: 10 });
  const [goal, setGoal] = useState({ targetAmount: 1000000, months: 60, currentSavings: 50000, interestRate: 7 });

  // Загружаем заметки из localStorage
  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem('financialNotes');
      if (savedNotes) {
        setNotes(savedNotes);
      }
    } catch (error) {
      console.error('Ошибка загрузки заметок:', error);
    }
  }, []);

  // Сохраняем заметки в localStorage при изменении
  useEffect(() => {
    if (notes) {
      try {
        localStorage.setItem('financialNotes', notes);
      } catch (error) {
        console.error('Ошибка сохранения заметок:', error);
      }
    }
  }, [notes]);

  const togglePanel = () => {
    setIsOpen(!isOpen);
  };

  const handleSaveNotes = () => {
    if (notes.trim()) {
      try {
        localStorage.setItem('financialNotes', notes);
        // Показываем уведомление
        const alert = document.createElement('div');
        alert.className = 'notes-save-alert';
        alert.textContent = '✅ Заметки сохранены';
        document.body.appendChild(alert);
        setTimeout(() => {
          alert.classList.add('show');
        }, 10);
        setTimeout(() => {
          alert.classList.remove('show');
          setTimeout(() => document.body.removeChild(alert), 300);
        }, 2000);
      } catch (error) {
        console.error('Ошибка сохранения:', error);
      }
    }
  };

  const calculators = [
    { id: 'savings', icon: '💰', name: 'Экономия' },
    { id: 'loan', icon: '🏦', name: 'Кредит' },
    { id: 'investment', icon: '📈', name: 'Инвестиции' },
    { id: 'goal', icon: '🎯', name: 'Цели' }
  ];

  // Функции расчета
  const calculateSavings = () => {
    const { monthlyAmount, months, interestRate } = savings;
    const monthlyRate = interestRate / 100 / 12;
    let total = 0;
    for (let i = 0; i < months; i++) {
      total = (total + monthlyAmount) * (1 + monthlyRate);
    }
    const invested = monthlyAmount * months;
    const earned = total - invested;
    return { total: Math.round(total), invested: Math.round(invested), earned: Math.round(earned) };
  };

  const calculateLoan = () => {
    const { amount, term, interestRate } = loan;
    const monthlyRate = interestRate / 100 / 12;
    const monthlyPayment = amount * monthlyRate * Math.pow(1 + monthlyRate, term) / (Math.pow(1 + monthlyRate, term) - 1);
    const totalPayment = monthlyPayment * term;
    const overpayment = totalPayment - amount;
    return { monthlyPayment: Math.round(monthlyPayment), totalPayment: Math.round(totalPayment), overpayment: Math.round(overpayment) };
  };

  const calculateInvestment = () => {
    const { initialAmount, monthlyContribution, years, returnRate } = investment;
    const monthlyRate = returnRate / 100 / 12;
    const months = years * 12;
    let total = initialAmount;
    for (let i = 0; i < months; i++) {
      total = (total + monthlyContribution) * (1 + monthlyRate);
    }
    const totalContributed = initialAmount + (monthlyContribution * months);
    const profit = total - totalContributed;
    return { total: Math.round(total), totalContributed: Math.round(totalContributed), profit: Math.round(profit), years };
  };

  const calculateGoal = () => {
    const { targetAmount, months, currentSavings, interestRate } = goal;
    const monthlyRate = interestRate / 100 / 12;
    const futureValue = currentSavings * Math.pow(1 + monthlyRate, months);
    const remaining = targetAmount - futureValue;
    if (remaining <= 0) {
      return { monthlyPayment: 0, achievable: true, extra: Math.abs(remaining) };
    }
    const monthlyPayment = remaining * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
    return { monthlyPayment: Math.round(monthlyPayment), achievable: true, extra: 0 };
  };

  return (
    <>
      {/* Кнопка открытия/закрытия */}
      <button 
        className={`notes-panel-toggle ${isOpen ? 'open' : ''}`}
        onClick={togglePanel}
        aria-label={isOpen ? 'Закрыть панель' : 'Открыть панель'}
      >
        <span className="toggle-icon">{isOpen ? '✕' : '📝'}</span>
      </button>

      {/* Боковая панель */}
      <aside className={`notes-panel ${isOpen ? 'open' : ''}`}>
        <div className="notes-panel-card">
          <div className="notes-panel-header">
            <h3 className="notes-panel-title">Заметки</h3>
            <button 
              className="notes-panel-close"
              onClick={togglePanel}
              aria-label="Закрыть"
            >
              ✕
            </button>
          </div>
          
          <div className="notes-panel-content">
            {/* Быстрый доступ к калькуляторам */}
            <div className="notes-calculators-section">
              <h6 className="notes-section-title">Калькуляторы</h6>
              <div className="notes-calculators-grid">
                {calculators.map(calc => (
                  <button
                    key={calc.id}
                    className={`notes-calculator-btn ${activeCalculator === calc.id ? 'active' : ''}`}
                    onClick={() => setActiveCalculator(activeCalculator === calc.id ? null : calc.id)}
                  >
                    <span className="calculator-icon">{calc.icon}</span>
                    <span className="calculator-name">{calc.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Активный калькулятор */}
            {activeCalculator === 'savings' && (
              <div className="calculator-inline">
                <h6 className="notes-section-title">💰 Калькулятор экономии</h6>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Сумма в месяц (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={savings.monthlyAmount}
                    onChange={(e) => setSavings({...savings, monthlyAmount: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Срок (месяцев)</Form.Label>
                  <Form.Control
                    type="number"
                    value={savings.months}
                    onChange={(e) => setSavings({...savings, months: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="calculator-label">Процент годовых (%)</Form.Label>
                  <Form.Control
                    type="number"
                    value={savings.interestRate}
                    onChange={(e) => setSavings({...savings, interestRate: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                {(() => {
                  const result = calculateSavings();
                  return (
                    <div className="calculator-result">
                      <div className="calculator-result-value">{result.total.toLocaleString()} ₽</div>
                      <div className="calculator-result-details">
                        Вложено: {result.invested.toLocaleString()} ₽<br/>
                        Заработано: {result.earned.toLocaleString()} ₽
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeCalculator === 'loan' && (
              <div className="calculator-inline">
                <h6 className="notes-section-title">🏦 Калькулятор кредита</h6>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Сумма кредита (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={loan.amount}
                    onChange={(e) => setLoan({...loan, amount: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Срок (месяцев)</Form.Label>
                  <Form.Control
                    type="number"
                    value={loan.term}
                    onChange={(e) => setLoan({...loan, term: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="calculator-label">Процент годовых (%)</Form.Label>
                  <Form.Control
                    type="number"
                    value={loan.interestRate}
                    onChange={(e) => setLoan({...loan, interestRate: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                {(() => {
                  const result = calculateLoan();
                  return (
                    <div className="calculator-result">
                      <div className="calculator-result-value">{result.monthlyPayment.toLocaleString()} ₽/мес</div>
                      <div className="calculator-result-details">
                        Всего выплата: {result.totalPayment.toLocaleString()} ₽<br/>
                        Переплата: {result.overpayment.toLocaleString()} ₽
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeCalculator === 'investment' && (
              <div className="calculator-inline">
                <h6 className="notes-section-title">📈 Калькулятор инвестиций</h6>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Начальный капитал (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={investment.initialAmount}
                    onChange={(e) => setInvestment({...investment, initialAmount: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Довложение в месяц (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={investment.monthlyContribution}
                    onChange={(e) => setInvestment({...investment, monthlyContribution: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Срок (лет)</Form.Label>
                  <Form.Control
                    type="number"
                    value={investment.years}
                    onChange={(e) => setInvestment({...investment, years: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="calculator-label">Доходность (% годовых)</Form.Label>
                  <Form.Control
                    type="number"
                    value={investment.returnRate}
                    onChange={(e) => setInvestment({...investment, returnRate: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                {(() => {
                  const result = calculateInvestment();
                  return (
                    <div className="calculator-result">
                      <div className="calculator-result-value">Через {result.years} лет: {result.total.toLocaleString()} ₽</div>
                      <div className="calculator-result-details">
                        Вложено: {result.totalContributed.toLocaleString()} ₽<br/>
                        Прибыль: {result.profit.toLocaleString()} ₽
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeCalculator === 'goal' && (
              <div className="calculator-inline">
                <h6 className="notes-section-title">🎯 Калькулятор целей</h6>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Целевая сумма (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={goal.targetAmount}
                    onChange={(e) => setGoal({...goal, targetAmount: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Текущие сбережения (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={goal.currentSavings}
                    onChange={(e) => setGoal({...goal, currentSavings: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="calculator-label">Срок (месяцев)</Form.Label>
                  <Form.Control
                    type="number"
                    value={goal.months}
                    onChange={(e) => setGoal({...goal, months: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="calculator-label">Процент годовых (%)</Form.Label>
                  <Form.Control
                    type="number"
                    value={goal.interestRate}
                    onChange={(e) => setGoal({...goal, interestRate: +e.target.value})}
                    className="calculator-input"
                  />
                </Form.Group>
                {(() => {
                  const result = calculateGoal();
                  return (
                    <div className="calculator-result">
                      {result.monthlyPayment > 0 ? (
                        <>
                          <div className="calculator-result-value">Откладывать: {result.monthlyPayment.toLocaleString()} ₽/мес</div>
                          <div className="calculator-result-details">Для достижения цели за {goal.months} месяцев</div>
                        </>
                      ) : (
                        <>
                          <div className="calculator-result-value">Цель достигнута!</div>
                          <div className="calculator-result-details">+{result.extra.toLocaleString()} ₽ сверх цели</div>
                        </>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Заметки */}
            <div className="notes-section">
              <h6 className="notes-section-title">Финансовый дневник</h6>
              <Form.Group>
                <Form.Control
                  as="textarea"
                  rows={6}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Записывайте свои финансовые мысли, цели и идеи..."
                  className="notes-textarea"
                />
                <div className="notes-actions">
                  <small className="notes-counter">
                    {notes.length}/5000
                  </small>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveNotes}
                    disabled={!notes.trim()}
                    className="notes-save-btn"
                  >
                    💾 Сохранить
                  </Button>
                </div>
              </Form.Group>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="notes-panel-overlay"
          onClick={togglePanel}
        />
      )}
    </>
  );
}

export default NotesPanel;

