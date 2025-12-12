import { useState, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, ProgressBar, Alert } from 'react-bootstrap';
import useLocalStorage from '../hooks/useLocalStorage';
import { formatCurrency, formatAmount } from '../utils/currencyFormatter';
import { EXPENSE_CATEGORIES } from '../utils/categories';
import { generateId } from '../utils/idGenerator';
import './Budgets.css';
 
function Budgets() {
  const [budgets, setBudgets] = useLocalStorage('budgets', []);
  const [transactions] = useLocalStorage('transactions', []);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [newBudget, setNewBudget] = useState({
    category: '',
    monthlyLimit: '',
    period: 'month'
  });

  // Получаем текущий месяц
  const currentMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  // Вычисляем расходы по категориям за текущий месяц
  const categoryExpenses = useMemo(() => {
    const expenses = {};
    
    transactions
      .filter(t => t.type === 'expense' && t.date)
      .forEach(transaction => {
        const transactionDate = new Date(transaction.date);
        const transactionMonth = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;
        
        if (transactionMonth === currentMonth) {
          const category = transaction.category || 'Прочее';
          expenses[category] = (expenses[category] || 0) + transaction.amount;
        }
      });
    
    return expenses;
  }, [transactions, currentMonth]);

  // Объединяем бюджеты с расходами
  const budgetsWithExpenses = useMemo(() => {
    return budgets.map(budget => {
      const spent = categoryExpenses[budget.category] || 0;
      const percentage = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0;
      const remaining = budget.monthlyLimit - spent;
      
      return {
        ...budget,
        spent,
        percentage: Math.min(100, percentage),
        remaining,
        isOverBudget: spent > budget.monthlyLimit,
        isWarning: percentage >= 80 && percentage < 100,
        isCritical: percentage >= 100
      };
    });
  }, [budgets, categoryExpenses]);

  // Получаем категории без бюджета
  const availableCategories = useMemo(() => {
    const budgetCategories = new Set(budgets.map(b => b.category));
    return EXPENSE_CATEGORIES.filter(cat => !budgetCategories.has(cat));
  }, [budgets]);

  const handleOpenModal = () => {
    setShowModal(true);
  };

  const handleCreateBudget = () => {
    if (!newBudget.category || !newBudget.monthlyLimit) {
      return;
    }

    const budget = {
      id: generateId(),
      category: newBudget.category,
      monthlyLimit: parseFloat(newBudget.monthlyLimit),
      period: newBudget.period,
      createdAt: new Date().toISOString()
    };

    setBudgets(prev => [...prev, budget]);
    setNewBudget({ category: '', monthlyLimit: '', period: 'month' });
    setShowModal(false);
  };

  const handleDeleteBudget = (id) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const handleEditBudget = (budget) => {
    setEditingBudget({ ...budget });
    setShowEditModal(true);
  };

  const handleUpdateBudget = () => {
    if (!editingBudget || !editingBudget.monthlyLimit || editingBudget.monthlyLimit <= 0) {
      return;
    }

    setBudgets(prev => prev.map(b => 
      b.id === editingBudget.id ? { ...b, monthlyLimit: parseFloat(editingBudget.monthlyLimit) } : b
    ));
    setShowEditModal(false);
    setEditingBudget(null);
  };

  // Общая статистика
  const totalStats = useMemo(() => {
    const totalLimit = budgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
    const totalSpent = Object.values(categoryExpenses).reduce((sum, amount) => sum + amount, 0);
    const totalRemaining = totalLimit - totalSpent;
    
    return {
      totalLimit,
      totalSpent,
      totalRemaining,
      percentage: totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0
    };
  }, [budgets, categoryExpenses]);

  return (
    <Container className="budgets-container">
      <div className="page-header">
        <h1 className="page-title">💰 Бюджетирование</h1>
        <Button 
          variant="primary" 
          onClick={handleOpenModal}
          disabled={availableCategories.length === 0}
          className="btn-add-budget"
        >
          <span className="btn-icon">➕</span>
          Добавить бюджет
        </Button>
      </div>

      {/* Общая статистика */}
      {budgets.length > 0 && (
        <Card className="stats-card">
          <Card.Body>
            <h5 className="stats-title">Общая статистика за {currentMonth}</h5>
            <Row>
              <Col md={3}>
                <div className="stat-item">
                  <div className="stat-label">Лимит</div>
                  <div className="stat-value stat-value-primary">
                    {formatAmount(totalStats.totalLimit)} ₽
                  </div>
                </div>
              </Col>
              <Col md={3}>
                <div className="stat-item">
                  <div className="stat-label">Потрачено</div>
                  <div className={`stat-value ${totalStats.totalSpent > totalStats.totalLimit ? 'stat-value-danger' : 'stat-value-success'}`}>
                    {formatAmount(totalStats.totalSpent)} ₽
                  </div>
                </div>
              </Col>
              <Col md={3}>
                <div className="stat-item">
                  <div className="stat-label">Остаток</div>
                  <div className={`stat-value ${totalStats.totalRemaining >= 0 ? 'stat-value-success' : 'stat-value-danger'}`}>
                    {formatAmount(totalStats.totalRemaining)} ₽
                  </div>
                </div>
              </Col>
              <Col md={3}>
                <div className="stat-item">
                  <div className="stat-label">Использовано</div>
                  <div className={`stat-value ${totalStats.percentage > 100 ? 'stat-value-danger' : 'stat-value-info'}`}>
                    {totalStats.percentage.toFixed(1)}%
                  </div>
                </div>
              </Col>
            </Row>
            <ProgressBar 
              now={Math.min(100, totalStats.percentage)} 
              variant={totalStats.percentage >= 100 ? 'danger' : totalStats.percentage >= 80 ? 'warning' : 'success'}
              className="stats-progress-bar"
            />
          </Card.Body>
        </Card>
      )}

      {/* Список бюджетов */}
      {budgetsWithExpenses.length === 0 ? (
        <Card className="empty-state-card">
          <Card.Body>
            <div className="empty-state-icon">💰</div>
            <Card.Text className="empty-state-text">
              У вас пока нет бюджетов
            </Card.Text>
            <Card.Text className="empty-state-subtext">
              Создайте бюджет для категорий расходов, чтобы контролировать свои траты
            </Card.Text>
            <Button variant="primary" onClick={handleOpenModal}>
              Создать первый бюджет
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {budgetsWithExpenses.map(budget => (
            <Col md={6} lg={4} key={budget.id} className="mb-4">
              <Card className={`budget-card ${budget.isCritical ? 'budget-critical' : budget.isWarning ? 'budget-warning' : ''}`}>
                <Card.Body>
                  <div className="budget-card-header">
                    <div>
                      <Card.Title className="budget-card-title">
                        {budget.category}
                      </Card.Title>
                      <small className="budget-card-limit">
                        Лимит: {formatAmount(budget.monthlyLimit)} ₽
                      </small>
                    </div>
                    <div className="budget-card-actions">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleEditBudget(budget)}
                        title="Редактировать"
                      >
                        ✏️
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteBudget(budget.id)}
                        title="Удалить"
                      >
                        ×
                      </Button>
                    </div>
                  </div>

                  {/* Предупреждения */}
                  {budget.isCritical && (
                    <Alert variant="danger" className="budget-alert">
                      ⚠️ Превышен лимит на {formatAmount(budget.spent - budget.monthlyLimit)} ₽
                    </Alert>
                  )}
                  {budget.isWarning && !budget.isCritical && (
                    <Alert variant="warning" className="budget-alert">
                      ⚠️ Использовано {budget.percentage.toFixed(0)}% лимита
                    </Alert>
                  )}

                  {/* Прогресс */}
                  <div className="budget-progress-section">
                    <div className="budget-progress-header">
                      <span className="budget-progress-spent">
                        Потрачено: <strong>{formatAmount(budget.spent)} ₽</strong>
                      </span>
                      <span className={`budget-progress-remaining ${budget.remaining >= 0 ? 'budget-progress-remaining-positive' : 'budget-progress-remaining-negative'}`}>
                        Остаток: {formatAmount(budget.remaining)} ₽
                      </span>
                    </div>
                    <ProgressBar
                      now={Math.min(100, budget.percentage)}
                      variant={budget.isCritical ? 'danger' : budget.isWarning ? 'warning' : 'success'}
                      className="budget-progress-bar"
                    />
                    <div className="budget-progress-percentage">
                      {budget.percentage.toFixed(1)}% использовано
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Модальное окно создания бюджета */}
      <Modal 
        show={showModal} 
        onHide={() => setShowModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Новый бюджет</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Категория</Form.Label>
              <Form.Select
                value={newBudget.category}
                onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                required
              >
                <option value="">Выберите категорию</option>
                {availableCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Месячный лимит (₽)</Form.Label>
              <Form.Control
                type="number"
                placeholder="10000"
                value={newBudget.monthlyLimit}
                onChange={(e) => setNewBudget({ ...newBudget, monthlyLimit: e.target.value })}
                min="1"
                step="100"
                required
              />
              <Form.Text className="text-muted">
                Максимальная сумма расходов на эту категорию в месяц
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateBudget}
            disabled={!newBudget.category || !newBudget.monthlyLimit}
          >
            Создать бюджет
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Модальное окно редактирования бюджета */}
      <Modal show={showEditModal} onHide={() => {
        setShowEditModal(false);
        setEditingBudget(null);
      }} centered>
        <Modal.Header closeButton>
          <Modal.Title>Редактировать бюджет</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingBudget && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Категория</Form.Label>
                <Form.Control
                  type="text"
                  value={editingBudget.category}
                  disabled
                  className="form-disabled"
                />
                <Form.Text className="text-muted">
                  Категорию нельзя изменить
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Месячный лимит (₽)</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="10000"
                  value={editingBudget.monthlyLimit}
                  onChange={(e) => setEditingBudget({ ...editingBudget, monthlyLimit: e.target.value })}
                  min="1"
                  step="100"
                  required
                />
                <Form.Text className="text-muted">
                  Максимальная сумма расходов на эту категорию в месяц
                </Form.Text>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowEditModal(false);
            setEditingBudget(null);
          }}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateBudget}
            disabled={!editingBudget || !editingBudget.monthlyLimit || editingBudget.monthlyLimit <= 0}
          >
            Сохранить изменения
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default Budgets;

