import { useState, useEffect } from 'react';
import { Card, Button, Form, ListGroup, Modal } from 'react-bootstrap';
import { generateId } from '../../utils/idGenerator';
import './QuickTasks.css';

function QuickTasks() {
  const [quickNotes, setQuickNotes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);

  // Загружаем задачи из localStorage
  useEffect(() => {
    try {
      const savedQuickNotes = localStorage.getItem('quickFinancialNotes');
      if (savedQuickNotes) {
        const parsed = JSON.parse(savedQuickNotes);
        setQuickNotes(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Ошибка загрузки задач:', error);
      setQuickNotes([]);
    }
  }, []);

  // Сохраняем задачи в localStorage при изменении
  useEffect(() => {
    try {
      localStorage.setItem('quickFinancialNotes', JSON.stringify(quickNotes));
    } catch (error) {
      console.error('Ошибка сохранения задач:', error);
    }
  }, [quickNotes]);

  const handleAddTask = () => {
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (quickNoteText && quickNoteText.trim()) {
      const newNote = {
        id: generateId(),
        text: quickNoteText.trim(),
        date: new Date().toLocaleDateString('ru-RU'),
        completed: false
      };
      setQuickNotes(prev => [...prev, newNote]);
      setQuickNoteText('');
      setShowModal(false);
    }
  };

  const deleteTask = (id) => {
    setQuickNotes(prev => prev.filter(note => note.id !== id));
  };

  const toggleTaskCompletion = (id) => {
    setQuickNotes(prev => prev.map(note => 
      note.id === id ? { ...note, completed: !note.completed } : note
    ));
  };

  const completedCount = quickNotes.filter(note => note.completed).length;
  const totalCount = quickNotes.length;
  const hasTasks = totalCount > 0;

  return (
    <>
      <div className={`quick-tasks-widget ${isMinimized ? 'minimized' : ''}`}>
        <Card className="quick-tasks-card">
          <Card.Header className="quick-tasks-header">
            <div className="d-flex align-items-center gap-2">
              <span className="quick-tasks-icon">📝</span>
              <h6 className="mb-0">Быстрые задачи</h6>
              {hasTasks && (
                <span className="quick-tasks-badge">
                  {completedCount}/{totalCount}
                </span>
              )}
            </div>
            <div className="d-flex gap-1">
              <Button
                variant="link"
                size="sm"
                className="quick-tasks-toggle-btn"
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? 'Развернуть' : 'Свернуть'}
              >
                {isMinimized ? '▼' : '▲'}
              </Button>
            </div>
          </Card.Header>
          
          {!isMinimized && (
            <Card.Body className="quick-tasks-body">
              {hasTasks ? (
                <ListGroup variant="flush" className="quick-tasks-list">
                  {quickNotes.slice(0, 5).map((note) => (
                    <ListGroup.Item 
                      key={note.id}
                      className={`quick-task-item ${note.completed ? 'completed' : ''}`}
                    >
                      <div className="d-flex align-items-start gap-2">
                        <Form.Check
                          type="checkbox"
                          checked={note.completed}
                          onChange={() => toggleTaskCompletion(note.id)}
                          className="quick-task-checkbox"
                        />
                        <div className="flex-grow-1">
                          <div className="quick-task-text">{note.text}</div>
                          <small className="quick-task-date">{note.date}</small>
                        </div>
                        <Button
                          variant="link"
                          size="sm"
                          className="quick-task-delete"
                          onClick={() => deleteTask(note.id)}
                          title="Удалить"
                        >
                          ×
                        </Button>
                      </div>
                    </ListGroup.Item>
                  ))}
                  {quickNotes.length > 5 && (
                    <div className="quick-tasks-more">
                      <small className="text-muted">
                        И еще {quickNotes.length - 5} задач...
                      </small>
                    </div>
                  )}
                </ListGroup>
              ) : (
                <div className="quick-tasks-empty">
                  <div className="quick-tasks-empty-icon">📝</div>
                  <p className="mb-2">Нет задач</p>
                  <small className="text-muted">Добавьте первую задачу</small>
                </div>
              )}
              
              <Button
                variant="primary"
                size="sm"
                className="w-100 mt-3"
                onClick={handleAddTask}
              >
                ➕ Добавить задачу
              </Button>
            </Card.Body>
          )}
        </Card>
      </div>

      {/* Модальное окно добавления задачи */}
      <Modal 
        show={showModal} 
        onHide={() => {
          setShowModal(false);
          setQuickNoteText('');
        }}
        centered
        className="quick-task-modal"
      >
        <Modal.Header closeButton className="quick-task-modal-header">
          <Modal.Title className="quick-task-modal-title">
            <span className="modal-icon">➕</span>
            Новая задача
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="quick-task-modal-body">
          <Form.Group>
            <Form.Control
              type="text"
              placeholder="Введите задачу..."
              value={quickNoteText}
              onChange={(e) => setQuickNoteText(e.target.value)}
              autoFocus
              className="quick-task-input"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSubmit();
                }
              }}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="quick-task-modal-footer">
          <Button 
            variant="outline-secondary" 
            onClick={() => {
              setShowModal(false);
              setQuickNoteText('');
            }}
            className="quick-task-cancel-btn"
          >
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmit}
            disabled={!quickNoteText || !quickNoteText.trim()}
            className="quick-task-submit-btn"
          >
            Добавить
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default QuickTasks;

