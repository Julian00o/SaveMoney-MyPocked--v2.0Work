import { Modal, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

function ConfirmDialog({ 
  show, 
  onHide, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Подтвердить',
  variant = 'danger'
}) {
  const navigate = useNavigate();

  const handleCloseWithRedirect = () => {
    console.log('Closing dialog and redirecting to home');
    navigate('/');
    onHide();
  };

  const handleConfirmClick = () => {
    console.log('Confirming action');
    onConfirm();
    onHide();
  };

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      centered
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <span>{title}</span>
          <button 
            onClick={handleCloseWithRedirect}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '24px',
              color: '#dc3545',
              cursor: 'pointer',
              padding: '0 10px',
              lineHeight: '1'
            }}
            title="Закрыть и перейти на главную"
          >
            ✕
          </button>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {message}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Отмена
        </Button>
        <Button variant={variant} onClick={handleConfirmClick}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ConfirmDialog;