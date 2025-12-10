import { formatCurrency } from '../../utils/currencyFormatter';
import { formatDate } from '../../utils/dateFormatter';
import './Lobby.css';

function Lobby({ data, onDelete }) {
  return (
    <div className="lobby">
      <h2>История транзакций</h2>
      {data.length === 0 ? (
        <p className="empty-state">Нет транзакций</p>
      ) : (
        <div className="transactions-list">
          {data.map((transaction) => (
            <div 
              key={transaction.id} 
              className={`transaction-item ${transaction.type}`}
            >
              <div className="transaction-info">
                <div className="transaction-main">
                  <span className="title">{transaction.title}</span>
                  {transaction.category && (
                    <span className="category-badge">
                      {transaction.category}
                    </span>
                  )}
                </div>
                <div className="transaction-meta">
                  <span className="date">{formatDate(transaction.date)}</span>
                  <span className={`amount ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </span>
                </div>
              </div>
              <button 
                className="delete-btn"
                onClick={() => onDelete(transaction.id)}
                title="Удалить транзакцию"
                aria-label="Удалить транзакцию"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Lobby;
