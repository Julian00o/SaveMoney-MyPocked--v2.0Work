import { formatCurrency } from '../../utils/currencyFormatter';
import { formatDate } from '../../utils/dateFormatter';
import './Lobby.css';

function Lobby({ data = [], onDelete, newTransactionId, deletingTransactionId }) {
  console.log('Lobby received data:', data);

  if (!data || data.length === 0) {
    return (
      <div className="lobby">
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p className="empty-state-text">Нет транзакций</p>
          <p className="empty-state-subtext">Добавьте первую транзакцию</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lobby">
      <div className="transactions-list">
        {data.map((transaction, index) => (
          <div 
            key={transaction.id || index}
            className={`transaction-item ${transaction.type} ${
              newTransactionId === transaction.id ? 'new-transaction' : ''
            } ${
              deletingTransactionId === transaction.id ? 'deleting-transaction' : ''
            }`}
          >
            <div className="transaction-info">
              <div className="transaction-main">
                <span className="transaction-type-icon">
                  {transaction.type === 'income' ? '📥' : '📤'}
                </span>
                <div className="transaction-details">
                  <span className="title">{transaction.title}</span>
                  {transaction.category && (
                    <span className="category-badge">{transaction.category}</span>
                  )}
                </div>
              </div>
              <div className="transaction-meta">
                <span className="date">
                  <span className="date-icon">📅</span>
                  {formatDate(transaction.date)}
                </span>
                <span className={`amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
              </div>
            </div>
            <button 
              className="delete-btn"
              onClick={() => onDelete(transaction.id)}
              title="Удалить транзакцию"
            >
              <span className="delete-icon">🗑️</span>
              <span className="delete-text">Удалить</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Lobby;