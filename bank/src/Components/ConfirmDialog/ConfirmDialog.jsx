import { Modal, Button } from 'react-bootstrap';

/**
 * Компонент для подтверждения действий
 * Заменяет window.confirm на красивое модальное окно
 */
function ConfirmDialog({ show, onHide, onConfirm, title, message, confirmText = 'Подтвердить', variant = 'danger' }) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p style={{ color: 'var(--color-text)', margin: 0 }}>{message}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Отмена
        </Button>
        <Button variant={variant} onClick={() => {
          onConfirm();
          onHide();
        }}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ConfirmDialog;

