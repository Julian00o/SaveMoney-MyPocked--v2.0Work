import { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, ProgressBar } from 'react-bootstrap';
import useLocalStorage from '../hooks/useLocalStorage';
import { generateId } from '../utils/idGenerator';
import { formatCurrency, formatAmount } from '../utils/currencyFormatter';
import { getDaysUntil, formatDateInput } from '../utils/dateFormatter';
import ConfirmDialog from '../Components/ConfirmDialog/ConfirmDialog';
import AmountInput from '../Components/AmountInput/AmountInput';
import './Plans.css';

function Plans() {
  const [goals, setGoals] = useLocalStorage('financialGoals', []);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAmountInput, setShowAmountInput] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState(null);
  const [goalToAddAmount, setGoalToAddAmount] = useState(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '0',
    deadline: '',
    category: 'other'
  });

  const handleOpenModal = () => {
    setShowModal(true);
  };

  const handleCreateGoal = () => {
    if (!newGoal.title || !newGoal.targetAmount) {
      return;
    }

    const goal = {
      id: generateId(),
      ...newGoal,
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: parseFloat(newGoal.currentAmount) || 0,
      createdAt: new Date().toISOString(),
      completed: false
    };
    
    setGoals(prev => [...prev, goal]);
    setNewGoal({ 
      title: '', 
      targetAmount: '', 
      currentAmount: '0', 
      deadline: '',
      category: 'other' 
    });
    setShowModal(false);
  };

  const addToGoal = (id, amount) => {
    setGoals(prev => prev.map(goal => {
      if (goal.id === id) {
        const newAmount = goal.currentAmount + amount;
        return { 
          ...goal, 
          currentAmount: newAmount,
          completed: newAmount >= goal.targetAmount
        };
      }
      return goal;
    }));
  };

  const handleDeleteClick = (id) => {
    setGoalToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    if (goalToDelete) {
      setGoals(prev => prev.filter(goal => goal.id !== goalToDelete));
      setGoalToDelete(null);
    }
  };

  const handleAddAmountClick = (id) => {
    setGoalToAddAmount(id);
    setShowAmountInput(true);
  };

  const handleAddAmountConfirm = (amount) => {
    if (goalToAddAmount) {
      addToGoal(goalToAddAmount, amount);
      setGoalToAddAmount(null);
    }
  };

  const getProgress = (goal) => {
    if (!goal.targetAmount || goal.targetAmount === 0) return 0;
    return Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
  };

  // Статистика
  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalCurrent = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;
  const completedGoals = goals.filter(goal => goal.currentAmount >= goal.targetAmount).length;

  return (
    <Container className="plans-container">

      {/* Заголовок */}
      <div className="page-header">
        <h1 className="page-title">Финансовые цели</h1>
        <Button 
          variant="primary" 
          onClick={handleOpenModal}
          className="btn-large"
        >
          <span className="btn-icon">🎯</span>
          Новая цель
        </Button>
      </div>

      {/* Статистика */}
      {goals.length > 0 && (
        <div className="goals-stats">
          <div className="stats-header">
            <h2>Общая статистика</h2>
            <span className="badge-primary">
              Всего целей: {goals.length}
            </span>
          </div>
          
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value stat-value-primary">
                {formatAmount(totalCurrent)} ₽
              </div>
              <div className="stat-label">Собрано всего</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value stat-value-secondary">
                {formatAmount(totalTarget)} ₽
              </div>
              <div className="stat-label">Все цели</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value stat-value-info">
                {totalProgress.toFixed(1)}%
              </div>
              <div className="stat-label">Общий прогресс</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value stat-value-success">
                {completedGoals}
              </div>
              <div className="stat-label">Выполнено целей</div>
            </div>
          </div>
        </div>
      )}

      {/* Список целей */}
      <Row>
        {goals.length > 0 ? (
          goals.map((goal, index) => {
            const progress = getProgress(goal);
            const daysLeft = goal.deadline ? getDaysUntil(goal.deadline) : null;
            
            return (
              <Col md={6} lg={4} key={goal.id} className="mb-4">
                <Card className="goal-card">
                  <Card.Body>
                    <div className="goal-header">
                      <Card.Title>
                        {goal.completed ? '✅ ' : '🎯 '}
                        {goal.title}
                      </Card.Title>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteClick(goal.id)}
                        title="Удалить цель"
                      >
                        ×
                      </Button>
                    </div>
                    
                    <div className="goal-progress">
                      <ProgressBar 
                        now={progress} 
                        variant={progress >= 100 ? 'success' : 'primary'}
                      />
                      <div className="goal-amounts">
                        <span title="Текущая сумма">
                          {formatAmount(goal.currentAmount)} ₽
                        </span>
                        <span title="Целевая сумма">
                          {formatAmount(goal.targetAmount)} ₽
                        </span>
                      </div>
                      <div className="progress-text">
                        {progress >= 100 ? '✅ ГОТОВО!' : `${progress.toFixed(1)}%`}
                      </div>
                    </div>

                    {goal.deadline && (
                      <div className="goal-deadline">
                        До: {formatDateInput(goal.deadline)}
                        {daysLeft !== null && (
                          <span className={`deadline-badge ${
                            daysLeft <= 7 ? 'deadline-critical' : 
                            daysLeft <= 30 ? 'deadline-warning' : 
                            'deadline-ok'
                          }`}>
                            {daysLeft} дн.
                          </span>
                        )}
                      </div>
                    )}

                    {!goal.completed && (
                      <div className="goal-actions">
                        <Button 
                          variant="outline-success" 
                          size="sm"
                          onClick={() => addToGoal(goal.id, 1000)}
                        >
                          + 1 000 ₽
                        </Button>
                        <Button 
                          variant="outline-success" 
                          size="sm"
                          onClick={() => addToGoal(goal.id, 5000)}
                        >
                          + 5 000 ₽
                        </Button>
                        <Button 
                          variant="outline-success" 
                          size="sm"
                          onClick={() => handleAddAmountClick(goal.id)}
                        >
                          Другая сумма
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            );
          })
        ) : (
          <Col xs={12}>
            <Card className="empty-state-card">
              <Card.Body>
                <div className="empty-state-icon">🎯</div>
                <Card.Text className="empty-state-text">
                  У вас пока нет финансовых целей
                </Card.Text>
                <Button 
                  variant="primary" 
                  onClick={handleOpenModal}
                  className="btn-large"
                >
                  <span className="btn-icon">✨</span>
                  Создать первую цель
                </Button>
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>

      {/* Модальное окно создания цели */}
      <Modal 
        show={showModal} 
        onHide={() => setShowModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Новая финансовая цель</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-4">
              <Form.Label>Название цели</Form.Label>
              <Form.Control
                type="text"
                placeholder="Например: Накопить на машину, Отпуск в Турции, Ремонт квартиры"
                value={newGoal.title}
                onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                autoFocus
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Целевая сумма (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="100000"
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
                    min="100"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Текущая сумма (₽)</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="0"
                    value={newGoal.currentAmount}
                    onChange={(e) => setNewGoal({...newGoal, currentAmount: e.target.value})}
                    min="0"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Срок цели</Form.Label>
                  <Form.Control
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                    min={formatDateInput(new Date())}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Категория</Form.Label>
                  <Form.Select
                    value={newGoal.category}
                    onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                  >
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
          <Button 
            variant="secondary" 
            onClick={() => setShowModal(false)}
          >
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateGoal}
            disabled={!newGoal.title || !newGoal.targetAmount}
          >
            <span className="btn-icon">✨</span>
            Создать цель
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Модальное окно подтверждения удаления */}
      <ConfirmDialog
        show={showDeleteConfirm}
        onHide={() => {
          setShowDeleteConfirm(false);
          setGoalToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Удалить цель?"
        message="Вы уверены, что хотите удалить эту цель? Это действие нельзя отменить."
        confirmText="Удалить"
        variant="danger"
      />

      {/* Модальное окно ввода суммы */}
      <AmountInput
        show={showAmountInput}
        onHide={() => {
          setShowAmountInput(false);
          setGoalToAddAmount(null);
        }}
        onConfirm={handleAddAmountConfirm}
        title="Добавить к цели"
        placeholder="Введите сумму для добавления"
      />
    </Container>
  );
}

export default Plans;
