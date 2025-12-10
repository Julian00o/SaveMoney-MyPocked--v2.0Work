import { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Card, Accordion, Button, Form, Alert, ListGroup, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import useLocalStorage from '../hooks/useLocalStorage';
import { formatAmount } from '../utils/currencyFormatter';
import { generateId } from '../utils/idGenerator';
import ConfirmDialog from '../Components/ConfirmDialog/ConfirmDialog';
import './Info.css';

function Info() {
  const navigate = useNavigate();
  const [transactions] = useLocalStorage('transactions', []);
  const [goals] = useLocalStorage('financialGoals', []);
  const [activeTab, setActiveTab] = useState('tips');
  const [notes, setNotes] = useState('');
  const [quickNotes, setQuickNotes] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [showCreateGoalModal, setShowCreateGoalModal] = useState(false);
  
  // Калькулятор экономии
  const [savings, setSavings] = useState({
    monthlyAmount: 10000,
    months: 12,
    interestRate: 8
  });
  
  // Калькулятор кредита
  const [loan, setLoan] = useState({
    amount: 500000,
    term: 36,
    interestRate: 12
  });
  
  // Калькулятор инвестиций
  const [investment, setInvestment] = useState({
    initialAmount: 100000,
    monthlyContribution: 10000,
    years: 10,
    returnRate: 10
  });
  
  // Вычисляем реальные данные о доходах
  const realIncomeData = useMemo(() => {
    const incomeTransactions = transactions.filter(t => t.type === 'income');
    const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
    const avgMonthlyIncome = incomeTransactions.length > 0 
      ? totalIncome / Math.max(1, new Set(incomeTransactions.map(t => {
          const date = new Date(t.date);
          return `${date.getFullYear()}-${date.getMonth()}`;
        })).size)
      : 0;
    
    return {
      totalIncome,
      avgMonthlyIncome,
      transactionCount: incomeTransactions.length
    };
  }, [transactions]);

  // Калькулятор целей
  const [goal, setGoal] = useState({
    targetAmount: 1000000,
    months: 60,
    currentSavings: 50000,
    interestRate: 7
  });

  // Автоматически заполняем текущие сбережения из реальных целей
  useEffect(() => {
    if (goals.length > 0) {
      const totalCurrentSavings = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
      if (totalCurrentSavings > 0) {
        setGoal(prev => ({ ...prev, currentSavings: totalCurrentSavings }));
      }
    }
  }, [goals]);

  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem('financialNotes');
      const savedQuickNotes = localStorage.getItem('quickFinancialNotes');
      
      if (savedNotes) setNotes(savedNotes);
      if (savedQuickNotes) {
        const parsed = JSON.parse(savedQuickNotes);
        setQuickNotes(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    }
  }, []);

  const saveNotes = () => {
    if (!notes.trim()) {
      showAlert('Заметки пустые. Введите текст перед сохранением.', 'warning');
      return;
    }
    localStorage.setItem('financialNotes', notes);
    showAlert('✅ Заметки успешно сохранены!', 'success');
  };

  const [showQuickNoteModal, setShowQuickNoteModal] = useState(false);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [showClearNotesConfirm, setShowClearNotesConfirm] = useState(false);

  const addQuickNote = () => {
    setShowQuickNoteModal(true);
  };

  const handleQuickNoteSubmit = () => {
    if (quickNoteText && quickNoteText.trim()) {
      try {
        const newNote = {
          id: generateId(),
          text: quickNoteText.trim(),
          date: new Date().toLocaleDateString('ru-RU'),
          completed: false
        };
        const updatedNotes = [...quickNotes, newNote];
        setQuickNotes(updatedNotes);
        localStorage.setItem('quickFinancialNotes', JSON.stringify(updatedNotes));
        showAlert('Заметка добавлена!', 'success');
        setQuickNoteText('');
        setShowQuickNoteModal(false);
      } catch (error) {
        console.error('Ошибка сохранения задачи:', error);
        showAlert('Ошибка при сохранении задачи', 'danger');
      }
    }
  };

  const deleteQuickNote = (id) => {
    try {
      const updatedNotes = quickNotes.filter(note => note.id !== id);
      setQuickNotes(updatedNotes);
      localStorage.setItem('quickFinancialNotes', JSON.stringify(updatedNotes));
      showAlert('Заметка удалена!', 'info');
    } catch (error) {
      console.error('Ошибка удаления задачи:', error);
      showAlert('Ошибка при удалении задачи', 'danger');
    }
  };

  const toggleNoteCompletion = (id) => {
    try {
      const updatedNotes = quickNotes.map(note => 
        note.id === id ? { ...note, completed: !note.completed } : note
      );
      setQuickNotes(updatedNotes);
      localStorage.setItem('quickFinancialNotes', JSON.stringify(updatedNotes));
    } catch (error) {
      console.error('Ошибка обновления задачи:', error);
    }
  };

  const showAlert = (message, variant = 'success') => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  // Расчеты для калькуляторов
  const calculateSavings = () => {
    const { monthlyAmount, months, interestRate } = savings;
    const monthlyRate = interestRate / 100 / 12;
    let total = 0;
    
    for (let i = 0; i < months; i++) {
      total = (total + monthlyAmount) * (1 + monthlyRate);
    }
    
    const invested = monthlyAmount * months;
    const earned = total - invested;
    
    return {
      total: Math.round(total),
      invested: Math.round(invested),
      earned: Math.round(earned)
    };
  };

  const calculateLoan = () => {
    const { amount, term, interestRate } = loan;
    const monthlyRate = interestRate / 100 / 12;
    const monthlyPayment = amount * monthlyRate * Math.pow(1 + monthlyRate, term) / 
                          (Math.pow(1 + monthlyRate, term) - 1);
    
    const totalPayment = monthlyPayment * term;
    const overpayment = totalPayment - amount;
    
    return {
      monthlyPayment: Math.round(monthlyPayment),
      totalPayment: Math.round(totalPayment),
      overpayment: Math.round(overpayment)
    };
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
    
    return {
      total: Math.round(total),
      totalContributed: Math.round(totalContributed),
      profit: Math.round(profit),
      years
    };
  };

  const calculateGoal = () => {
    const { targetAmount, months, currentSavings, interestRate } = goal;
    const monthlyRate = interestRate / 100 / 12;
    const futureValue = currentSavings * Math.pow(1 + monthlyRate, months);
    const remaining = targetAmount - futureValue;
    
    if (remaining <= 0) {
      return {
        monthlyPayment: 0,
        achievable: true,
        extra: Math.abs(remaining)
      };
    }
    
    const monthlyPayment = remaining * monthlyRate / 
                          (Math.pow(1 + monthlyRate, months) - 1);
    
    return {
      monthlyPayment: Math.round(monthlyPayment),
      achievable: true,
      extra: 0
    };
  };

  const financialTips = [
    {
      title: " Ведите бюджет",
      content: "Регулярно отслеживайте свои доходы и расходы. Используйте приложения для учета финансов или простую таблицу. Это поможет понять, куда уходят деньги и где можно оптимизировать расходы."
    },
    {
      title: " Создайте финансовую подушку",
      content: "Накопите сумму, равную 3-6 месяцам расходов на непредвиденные ситуации. Храните эти деньги на отдельном счете с возможностью быстрого доступа, но не используйте их для повседневных трат."
    },
    {
      title: " Ставьте финансовые цели",
      content: "Определите конкретные цели (покупка жилья, образование, путешествия) и планируйте их достижение. Разбейте крупные цели на небольшие этапы и регулярно откладывайте деньги на их реализацию."
    },
    {
      title: "Диверсифицируйте доходы",
      content: "Рассмотрите возможность создания нескольких источников дохода. Это может быть инвестирование, фриланс, пассивный доход от аренды или создание собственного бизнеса. Диверсификация снижает финансовые риски."
    },
    {
      title: " Инвестируйте в знания",
      content: "Постоянно обучайтесь финансовой грамотности. Читайте книги, посещайте курсы, изучайте инвестиционные инструменты. Знания - это лучшая инвестиция, которая всегда окупается."
    },
    {
      title: " Начните сейчас",
      content: "Не откладывайте финансовое планирование на потом. Даже небольшие, но регулярные шаги сегодня приведут к значительным результатам в будущем. Время - ваш главный союзник в достижении финансовых целей."
    }
  ];

  const exportData = () => {
    const transactions = localStorage.getItem('transactions');
    const goals = localStorage.getItem('financialGoals');
    const financialNotes = localStorage.getItem('financialNotes');
    const quickNotes = localStorage.getItem('quickFinancialNotes');
    
    const data = {
      transactions: transactions ? JSON.parse(transactions) : [],
      goals: goals ? JSON.parse(goals) : [],
      notes: financialNotes || '',
      quickNotes: quickNotes ? JSON.parse(quickNotes) : [],
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moneyflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showAlert('Данные экспортированы!', 'success');
  };

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const clearData = () => {
    setShowClearConfirm(true);
  };

  const handleClearConfirm = () => {
    localStorage.removeItem('transactions');
    localStorage.removeItem('financialGoals');
    localStorage.removeItem('financialNotes');
    localStorage.removeItem('quickFinancialNotes');
    setNotes('');
    setQuickNotes([]);
    showAlert('Все данные очищены!', 'info');
    setShowClearConfirm(false);
  };

  return (
    <Container className="info-container">
      {alert.show && (
        <Alert variant={alert.variant} className="mt-3">
          {alert.message}
        </Alert>
      )}
      
      <h1 className="page-title"> Финансовый помощник</h1>
      
      {/* Навигация по вкладкам */}
      <Row className="mb-4">
        <Col>
          <div className="info-tabs">
            <Button
              variant={activeTab === 'tips' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('tips')}
            >
               Советы
            </Button>
            <Button
              variant={activeTab === 'notes' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('notes')}
            >
               Мои заметки
            </Button>
            <Button
              variant={activeTab === 'calculators' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('calculators')}
            >
               Калькуляторы
            </Button>
            <Button
              variant={activeTab === 'settings' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('settings')}
            >
               Настройки
            </Button>
          </div>
        </Col>
      </Row>

      {/* Контент вкладок */}
      <Row>
        <Col>
          {activeTab === 'tips' && (
            <Card>
              <Card.Header>
                <h5>Финансовые советы для успеха</h5>
              </Card.Header>
              <Card.Body>
                <Accordion defaultActiveKey="0">
                  {financialTips.map((tip, index) => (
                    <Accordion.Item key={index} eventKey={index.toString()}>
                      <Accordion.Header>{tip.title}</Accordion.Header>
                      <Accordion.Body>{tip.content}</Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </Card.Body>
            </Card>
          )}

          {activeTab === 'notes' && (
            <Row>
              <Col lg={8}>
                <Card className="notes-card">
                  <Card.Header>
                    <h5> Финансовый дневник</h5>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-4">
                      <Form.Label className="form-label-custom">Записывайте свои финансовые мысли, цели и идеи:</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={12}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Например: 
• Хочу накопить на отпуск к лету
• Нужно сократить расходы на доставку еды
• Интересно изучить инвестиции в акции
• Планирую увеличить доход на 20% в этом году
• Важные финансовые уроки..."
                        className="notes-textarea"
                        aria-label="Финансовый дневник"
                        maxLength={5000}
                      />
                      <Form.Text className="text-muted mt-2">
                        {notes.length}/5000 символов
                      </Form.Text>
                    </Form.Group>
                    <div className="d-flex gap-3 flex-wrap">
                      <Button 
                        variant="primary" 
                        onClick={saveNotes} 
                        size="lg"
                        className="save-notes-btn"
                        disabled={!notes.trim()}
                      >
                        💾 Сохранить заметки
                      </Button>
                      <Button 
                        variant="outline-secondary" 
                        onClick={() => {
                          if (notes.trim()) {
                            setShowClearNotesConfirm(true);
                          }
                        }}
                        size="lg"
                        className="clear-notes-btn"
                        disabled={!notes.trim()}
                      >
                        🗑️ Очистить
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              
              <Col lg={4}>
                <Card className="quick-notes-card">
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0"> 📝 Быстрые задачи</h5>
                    <Button 
                      variant="outline-primary" 
                      size="lg" 
                      onClick={addQuickNote}
                      className="add-quick-note-btn"
                    >
                      ➕ Добавить
                    </Button>
                  </Card.Header>
                  <Card.Body>
                    {quickNotes.length === 0 ? (
                      <div className="empty-notes-state">
                        <div className="empty-notes-icon">📝</div>
                        <p>Нет задач. Добавьте первую!</p>
                      </div>
                    ) : (
                      <ListGroup variant="flush">
                        {quickNotes.map((note) => (
                          <ListGroup.Item 
                            key={note.id}
                            className={`quick-note-item ${note.completed ? 'completed' : ''}`}
                          >
                            <div className="d-flex justify-content-between align-items-start">
                              <div className="note-content">
                                <Form.Check
                                  type="checkbox"
                                  checked={note.completed}
                                  onChange={() => toggleNoteCompletion(note.id)}
                                  label={note.text}
                                  className="note-checkbox"
                                />
                                <small className="note-date">{note.date}</small>
                              </div>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => deleteQuickNote(note.id)}
                                className="delete-btn"
                              >
                                ×
                              </Button>
                            </div>
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                    )}
                    {quickNotes.length > 0 && (
                      <div className="notes-summary">
                        <small>
                          ✅ Выполнено: {quickNotes.filter(note => note.completed).length} из {quickNotes.length}
                        </small>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}

          {activeTab === 'calculators' && (
            <Row className="g-4">
              {/* Калькулятор экономии */}
              <Col md={6} lg={3}>
                <Card className="calculator-card">
                  <Card.Body>
                    <div className="calculator-icon"></div>
                    <Card.Title>Калькулятор экономии</Card.Title>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Сумма в месяц:</Form.Label>
                      <Form.Control
                        type="number"
                        value={savings.monthlyAmount}
                        onChange={(e) => setSavings({...savings, monthlyAmount: +e.target.value})}
                        min="100"
                        step="1000"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Срок (месяцев):</Form.Label>
                      <Form.Control
                        type="number"
                        value={savings.months}
                        onChange={(e) => setSavings({...savings, months: +e.target.value})}
                        min="1"
                        max="360"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Label>Процент годовых:</Form.Label>
                      <Form.Control
                        type="number"
                        value={savings.interestRate}
                        onChange={(e) => setSavings({...savings, interestRate: +e.target.value})}
                        min="0"
                        max="30"
                        step="0.5"
                      />
                    </Form.Group>
                    
                    {(() => {
                      const result = calculateSavings();
                      return (
                        <div className="calculator-result">
                          <div className="calculator-result-label">Итоговая сумма:</div>
                          <div className="calculator-result-value calculator-result-value-success">
                            {result.total.toLocaleString()} ₽
                          </div>
                          <div className="calculator-result-details">
                            Вложено: {result.invested.toLocaleString()} ₽<br/>
                            Заработано: {result.earned.toLocaleString()} ₽
                          </div>
                        </div>
                      );
                    })()}
                  </Card.Body>
                </Card>
              </Col>

              {/* Калькулятор кредита */}
              <Col md={6} lg={3}>
                <Card className="calculator-card">
                  <Card.Body>
                    <div className="calculator-icon"></div>
                    <Card.Title>Калькулятор кредита</Card.Title>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Сумма кредита:</Form.Label>
                      <Form.Control
                        type="number"
                        value={loan.amount}
                        onChange={(e) => setLoan({...loan, amount: +e.target.value})}
                        min="10000"
                        step="10000"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Срок (месяцев):</Form.Label>
                      <Form.Control
                        type="number"
                        value={loan.term}
                        onChange={(e) => setLoan({...loan, term: +e.target.value})}
                        min="1"
                        max="360"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Label>Процент годовых:</Form.Label>
                      <Form.Control
                        type="number"
                        value={loan.interestRate}
                        onChange={(e) => setLoan({...loan, interestRate: +e.target.value})}
                        min="0"
                        max="50"
                        step="0.5"
                      />
                    </Form.Group>
                    
                    {(() => {
                      const result = calculateLoan();
                      return (
                        <div className="calculator-result">
                          <div className="calculator-result-label">Платеж в месяц:</div>
                          <div className="calculator-result-value calculator-result-value-warning">
                            {result.monthlyPayment.toLocaleString()} ₽
                          </div>
                          <div className="calculator-result-details">
                            Всего выплата: {result.totalPayment.toLocaleString()} ₽<br/>
                            Переплата: {result.overpayment.toLocaleString()} ₽
                          </div>
                        </div>
                      );
                    })()}
                  </Card.Body>
                </Card>
              </Col>

              {/* Калькулятор инвестиций */}
              <Col md={6} lg={3}>
                <Card className="calculator-card">
                  <Card.Body>
                    <div className="calculator-icon"></div>
                    <Card.Title>Калькулятор инвестиций</Card.Title>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Начальный капитал:</Form.Label>
                      <Form.Control
                        type="number"
                        value={investment.initialAmount}
                        onChange={(e) => setInvestment({...investment, initialAmount: +e.target.value})}
                        min="0"
                        step="10000"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Довложение в месяц:</Form.Label>
                      <Form.Control
                        type="number"
                        value={investment.monthlyContribution}
                        onChange={(e) => setInvestment({...investment, monthlyContribution: +e.target.value})}
                        min="0"
                        step="1000"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Срок (лет):</Form.Label>
                      <Form.Control
                        type="number"
                        value={investment.years}
                        onChange={(e) => setInvestment({...investment, years: +e.target.value})}
                        min="1"
                        max="50"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Label>Доходность (% годовых):</Form.Label>
                      <Form.Control
                        type="number"
                        value={investment.returnRate}
                        onChange={(e) => setInvestment({...investment, returnRate: +e.target.value})}
                        min="0"
                        max="50"
                        step="0.5"
                      />
                    </Form.Group>
                    
                    {(() => {
                      const result = calculateInvestment();
                      return (
                        <div className="calculator-result">
                          <div className="calculator-result-label">Через {result.years} лет:</div>
                          <div className="calculator-result-value calculator-result-value-primary">
                            {result.total.toLocaleString()} ₽
                          </div>
                          <div className="calculator-result-details">
                            Вложено: {result.totalContributed.toLocaleString()} ₽<br/>
                            Прибыль: {result.profit.toLocaleString()} ₽
                          </div>
                        </div>
                      );
                    })()}
                  </Card.Body>
                </Card>
              </Col>

              {/* Калькулятор целей */}
              <Col md={6} lg={3}>
                <Card className="calculator-card">
                  <Card.Body>
                    <div className="calculator-icon"></div>
                    <Card.Title>Калькулятор целей</Card.Title>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Целевая сумма:</Form.Label>
                      <Form.Control
                        type="number"
                        value={goal.targetAmount}
                        onChange={(e) => setGoal({...goal, targetAmount: +e.target.value})}
                        min="1000"
                        step="10000"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Текущие сбережения:</Form.Label>
                      <Form.Control
                        type="number"
                        value={goal.currentSavings}
                        onChange={(e) => setGoal({...goal, currentSavings: +e.target.value})}
                        min="0"
                        step="10000"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Срок (месяцев):</Form.Label>
                      <Form.Control
                        type="number"
                        value={goal.months}
                        onChange={(e) => setGoal({...goal, months: +e.target.value})}
                        min="1"
                        max="360"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Label>Процент годовых:</Form.Label>
                      <Form.Control
                        type="number"
                        value={goal.interestRate}
                        onChange={(e) => setGoal({...goal, interestRate: +e.target.value})}
                        min="0"
                        max="30"
                        step="0.5"
                      />
                    </Form.Group>
                    
                    {(() => {
                      const result = calculateGoal();
                      const monthlyPayment = result.monthlyPayment || 0;
                      const incomePercentage = realIncomeData.avgMonthlyIncome > 0 
                        ? (monthlyPayment / realIncomeData.avgMonthlyIncome) * 100 
                        : 0;
                      
                      return (
                        <div className="calculator-result">
                          {result.achievable ? (
                            <>
                              {result.monthlyPayment > 0 ? (
                                <>
                                  <div className="calculator-result-label">Откладывать в месяц:</div>
                                  <div className="calculator-result-value calculator-result-value-info">
                                    {result.monthlyPayment.toLocaleString()} ₽
                                  </div>
                                  <div className="calculator-result-details">
                                    Для достижения цели<br/>
                                    за {goal.months} месяцев
                                    {realIncomeData.avgMonthlyIncome > 0 && (
                                      <>
                                        <br/>
                                        <small style={{ color: incomePercentage > 50 ? '#dc3545' : '#28a745' }}>
                                          {incomePercentage.toFixed(1)}% от среднего дохода
                                        </small>
                                      </>
                                    )}
                                  </div>
                                  <Button 
                                    variant="success" 
                                    size="sm" 
                                    className="mt-2 w-100"
                                    onClick={() => setShowCreateGoalModal(true)}
                                  >
                                    🎯 Создать цель из расчета
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <div className="calculator-result-label">Цель достигнута!</div>
                                  <div className="calculator-result-value calculator-result-value-success">
                                    +{result.extra.toLocaleString()} ₽
                                  </div>
                                  <div className="calculator-result-details">
                                    Останется сверх цели<br/>
                                    при текущих условиях
                                  </div>
                                </>
                              )}
                            </>
                          ) : (
                            <div className="calculator-result">
                              <div className="calculator-result-label text-danger">Цель недостижима</div>
                              <div className="calculator-result-details text-danger">
                                При текущих условиях
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </Card.Body>
                </Card>
              </Col>

              {/* Информация о калькуляторах */}
              <Col xs={12}>
                <Card className="calculator-info-card">
                  <Card.Body>
                    <h5>Как работают калькуляторы?</h5>
                    <Row>
                      <Col md={3}>
                        <div className="calculator-info-item">
                          <strong>💰 Калькулятор экономии:</strong>
                          <p className="small">Рассчитывает накопления с учетом сложного процента при регулярных пополнениях.</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="calculator-info-item">
                          <strong>🏦 Калькулятор кредита:</strong>
                          <p className="small">Использует формулу аннуитетных платежей для расчета ежемесячных выплат.</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="calculator-info-item">
                          <strong>📈 Калькулятор инвестиций:</strong>
                          <p className="small">Моделирует рост капитала с учетом сложного процента и регулярных довложений.</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="calculator-info-item">
                          <strong>🎯 Калькулятор целей:</strong>
                          <p className="small">Определяет необходимый ежемесячный платеж для достижения финансовой цели.</p>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}

          {activeTab === 'settings' && (
            <Card>
              <Card.Header>
                <h5> Управление данными</h5>
              </Card.Header>
              <Card.Body>
                <div className="settings-actions">
                  <div className="setting-item">
                    <div className="setting-icon">📥</div>
                    <h6>Экспорт данных</h6>
                    <p>Скачайте резервную копию всех ваших транзакций, целей и заметок в формате JSON. Рекомендуется регулярно делать backup ваших данных.</p>
                    <Button variant="success" onClick={exportData} size="lg">
                       Экспортировать данные
                    </Button>
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-icon">🔄</div>
                    <h6>Импорт данных</h6>
                    <p>Восстановите данные из ранее созданной резервной копии. Поддерживается формат JSON.</p>
                    <Button variant="warning" disabled size="lg">
                       Скоро будет доступно
                    </Button>
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-icon">🗑️</div>
                    <h6>Очистка данных</h6>
                    <p>Удалить все транзакции, финансовые цели и заметки. Это действие необратимо - все данные будут безвозвратно удалены.</p>
                    <Button variant="danger" onClick={clearData} size="lg">
                       Очистить все данные
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Модальное окно добавления быстрой заметки */}
      <Modal show={showQuickNoteModal} onHide={() => {
        setShowQuickNoteModal(false);
        setQuickNoteText('');
      }} centered>
        <Modal.Header closeButton>
          <Modal.Title>Добавить финансовую заметку</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Текст заметки</Form.Label>
            <Form.Control
              type="text"
              placeholder="Введите финансовую заметку"
              value={quickNoteText}
              onChange={(e) => setQuickNoteText(e.target.value)}
              autoFocus
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleQuickNoteSubmit();
                }
              }}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowQuickNoteModal(false);
            setQuickNoteText('');
          }}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleQuickNoteSubmit}
            disabled={!quickNoteText || !quickNoteText.trim()}
          >
            Добавить
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Модальное окно подтверждения очистки */}
      <Modal show={showClearConfirm} onHide={() => setShowClearConfirm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Очистить все данные?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Вы уверены, что хотите удалить все данные? Это действие нельзя отменить.</p>
          <p className="text-danger"><strong>Все транзакции, цели и заметки будут безвозвратно удалены.</strong></p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowClearConfirm(false)}>
            Отмена
          </Button>
          <Button variant="danger" onClick={handleClearConfirm}>
            Очистить все данные
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Модальное окно создания цели из калькулятора */}
      <Modal show={showCreateGoalModal} onHide={() => setShowCreateGoalModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>🎯 Создать финансовую цель</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info" className="mb-3">
            <strong>Данные из калькулятора:</strong><br/>
            Целевая сумма: {formatAmount(goal.targetAmount)} ₽<br/>
            Текущие сбережения: {formatAmount(goal.currentSavings)} ₽<br/>
            Срок: {goal.months} месяцев<br/>
            Необходимо откладывать: {formatAmount(calculateGoal().monthlyPayment || 0)} ₽/месяц
          </Alert>
          
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Название цели *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Например: Накопить на отпуск, Покупка машины"
                id="goal-title-input"
                autoFocus
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Целевая сумма (₽) *</Form.Label>
                  <Form.Control
                    type="number"
                    value={goal.targetAmount}
                    readOnly
                    disabled
                  />
                  <Form.Text className="text-muted">Из калькулятора</Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Текущая сумма (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    value={goal.currentSavings}
                    readOnly
                    disabled
                  />
                  <Form.Text className="text-muted">Из калькулятора</Form.Text>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Срок цели</Form.Label>
                  <Form.Control
                    type="date"
                    id="goal-deadline-input"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <Form.Text className="text-muted">
                    Или оставьте пустым (срок: {goal.months} месяцев)
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Категория</Form.Label>
                  <Form.Select id="goal-category-input">
                    <option value="travel">✈️ Путешествия</option>
                    <option value="car">🚗 Автомобиль</option>
                    <option value="home">🏠 Жильё/ремонт</option>
                    <option value="education">🎓 Образование</option>
                    <option value="electronics">💻 Техника</option>
                    <option value="health">💊 Здоровье</option>
                    <option value="other">⭐ Другое</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateGoalModal(false)}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={() => {
              const titleInput = document.getElementById('goal-title-input');
              const deadlineInput = document.getElementById('goal-deadline-input');
              const categoryInput = document.getElementById('goal-category-input');
              
              if (!titleInput || !titleInput.value.trim()) {
                showAlert('Введите название цели', 'danger');
                return;
              }
              
              // Вычисляем дату дедлайна
              let deadline = '';
              if (deadlineInput && deadlineInput.value) {
                deadline = deadlineInput.value;
              } else {
                const deadlineDate = new Date();
                deadlineDate.setMonth(deadlineDate.getMonth() + goal.months);
                deadline = deadlineDate.toISOString().split('T')[0];
              }
              
              // Сохраняем цель в localStorage
              const newGoal = {
                id: generateId(),
                title: titleInput.value.trim(),
                targetAmount: goal.targetAmount,
                currentAmount: goal.currentSavings,
                deadline: deadline,
                category: categoryInput ? categoryInput.value : 'other',
                createdAt: new Date().toISOString(),
                completed: false
              };
              
              const existingGoals = JSON.parse(localStorage.getItem('financialGoals') || '[]');
              existingGoals.push(newGoal);
              localStorage.setItem('financialGoals', JSON.stringify(existingGoals));
              
              showAlert('Цель успешно создана!', 'success');
              setShowCreateGoalModal(false);
              
              // Переходим на страницу целей через небольшую задержку
              setTimeout(() => {
                navigate('/plans');
              }, 1000);
            }}
          >
            ✨ Создать цель
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default Info;