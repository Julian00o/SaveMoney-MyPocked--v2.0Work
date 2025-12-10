import { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

/**
 * Компонент для ввода суммы
 * Заменяет prompt на красивое модальное окно
 */
function AmountInput({ show, onHide, onConfirm, title, placeholder = 'Введите сумму' }) {
  const [amount, setAmount] = useState('');

  const handleSubmit = () => {
    const numAmount = parseFloat(amount);
    if (!isNaN(numAmount) && numAmount > 0) {
      onConfirm(numAmount);
      setAmount('');
      onHide();
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group>
          <Form.Label style={{ color: 'var(--color-text)' }}>Сумма (₽)</Form.Label>
          <Form.Control
            type="number"
            placeholder={placeholder}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            autoFocus
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSubmit();
              }
            }}
          />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Отмена
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSubmit}
          disabled={!amount || parseFloat(amount) <= 0}
        >
          Добавить
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default AmountInput;

