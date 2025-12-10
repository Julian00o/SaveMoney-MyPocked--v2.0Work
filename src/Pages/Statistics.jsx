import { useState, useMemo, useEffect } from 'react';
import { Container, Row, Col, Card, Form } from 'react-bootstrap';
import useLocalStorage from '../hooks/useLocalStorage';
import { formatCurrency, formatAmount } from '../utils/currencyFormatter';
import './Statistics.css';

function Statistics() {
  const [period, setPeriod] = useState('month');
  const [transactions] = useLocalStorage('transactions', []);
  const [animateValues, setAnimateValues] = useState(false);

  // Анимация значений при изменении периода
  useEffect(() => {
    setAnimateValues(true);
    const timer = setTimeout(() => setAnimateValues(false), 1000);
    return () => clearTimeout(timer);
  }, [period]);

  // Фильтрация транзакций по периоду
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const filterDate = new Date();
    
    switch (period) {
      case 'week':
        filterDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        filterDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        return transactions;
    }
    
    return transactions.filter(t => new Date(t.date) >= filterDate);
  }, [transactions, period]);

  // Статистика по категориям
  const categoryStats = useMemo(() => {
    const stats = {};
    
    filteredTransactions.forEach(transaction => {
      // Используем поле category, если оно есть, иначе используем title для обратной совместимости
      const category = transaction.category || transaction.title || 'Без категории';
      
      if (!stats[category]) {
        stats[category] = { 
          income: 0, 
          expense: 0,
          count: 0
        };
      }
      
      if (transaction.type === 'income') {
        stats[category].income += transaction.amount;
      } else {
        stats[category].expense += transaction.amount;
      }
      stats[category].count++;
    });
    
    return Object.entries(stats)
      .map(([category, data]) => ({
        category,
        ...data,
        total: data.income - data.expense,
        incomePercentage: data.income > 0 ? (data.income / (data.income + data.expense)) * 100 : 0,
        expensePercentage: data.expense > 0 ? (data.expense / (data.income + data.expense)) * 100 : 0
      }))
      .sort((a, b) => Math.abs(b.total) - Math.abs(a.total))
      .slice(0, 10); // Показываем топ-10 категорий
  }, [filteredTransactions]);

  // Общая статистика
  const totalStats = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const avgIncome = filteredTransactions
      .filter(t => t.type === 'income').length > 0 
      ? income / filteredTransactions.filter(t => t.type === 'income').length 
      : 0;
    
    const avgExpense = filteredTransactions
      .filter(t => t.type === 'expense').length > 0 
      ? expense / filteredTransactions.filter(t => t.type === 'expense').length 
      : 0;
    
    return {
      income,
      expense,
      balance: income - expense,
      transactionCount: filteredTransactions.length,
      incomeTransactions: filteredTransactions.filter(t => t.type === 'income').length,
      expenseTransactions: filteredTransactions.filter(t => t.type === 'expense').length,
      avgIncome,
      avgExpense
    };
  }, [filteredTransactions]);


  // Данные для графика
  const chartData = useMemo(() => {
    if (categoryStats.length === 0) return [];
    
    return categoryStats.slice(0, 8).map(stat => ({
      category: stat.category,
      income: stat.income,
      expense: stat.expense,
      maxValue: Math.max(stat.income, stat.expense, 1)
    }));
  }, [categoryStats]);

  // Максимальное значение для масштабирования графика
  const maxChartValue = useMemo(() => {
    if (chartData.length === 0) return 1;
    return Math.max(...chartData.map(d => d.maxValue));
  }, [chartData]);

  return (
    <Container className="statistics-container">

      <h1 className="page-title">Статистика</h1>
      
      {/* Фильтр по периоду */}
      <Row className="mb-4">
        <Col className="text-center">
          <Form.Select 
            value={period} 
            onChange={(e) => setPeriod(e.target.value)}
            className="period-select"
          >
            <option value="week">📅 За неделю</option>
            <option value="month">📅 За месяц</option>
            <option value="quarter">📅 За квартал</option>
            <option value="year">📅 За год</option>
            <option value="all">📅 За все время</option>
          </Form.Select>
        </Col>
      </Row>

      {/* Общая статистика */}
      <Row className="mb-4 g-4">
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <Card.Title className="stat-card-title">
                <span className="stat-card-icon">📈</span>
                Доходы
              </Card.Title>
              <Card.Text 
                className={`text-success stat-card-value ${animateValues ? 'stat-card-value-animated' : ''}`}
              >
                +{formatAmount(totalStats.income)} ₽
              </Card.Text>
              <small className="stat-card-meta">
                {totalStats.incomeTransactions} транзакций
              </small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <Card.Title className="stat-card-title">
                <span className="stat-card-icon">📉</span>
                Расходы
              </Card.Title>
              <Card.Text 
                className={`text-danger stat-card-value ${animateValues ? 'stat-card-value-animated' : ''}`}
              >
                -{formatAmount(totalStats.expense)} ₽
              </Card.Text>
              <small className="stat-card-meta">
                {totalStats.expenseTransactions} транзакций
              </small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <Card.Title className="stat-card-title">
                <span className="stat-card-icon">⚖️</span>
                Баланс
              </Card.Title>
              <Card.Text 
                className={`${totalStats.balance >= 0 ? 'text-success' : 'text-danger'} stat-card-value ${animateValues ? 'stat-card-value-animated' : ''}`}
              >
                {totalStats.balance >= 0 ? '+' : ''}{formatAmount(totalStats.balance)} ₽
              </Card.Text>
              <small className="stat-card-meta">
                {totalStats.balance >= 0 ? 'Положительный' : 'Отрицательный'}
              </small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <Card.Title className="stat-card-title">
                <span className="stat-card-icon">🔄</span>
                Транзакции
              </Card.Title>
              <Card.Text className={`stat-card-value ${animateValues ? 'stat-card-value-animated' : ''}`} style={{ color: '#8b5cf6' }}>
                {totalStats.transactionCount}
              </Card.Text>
              <small className="stat-card-meta">
                Всего операций
              </small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Визуализация данных */}
      {chartData.length > 0 && (
        <div className="chart-container">
          <h3 className="chart-title">Распределение по категориям</h3>
          <div className="chart">
            {chartData.map((data, index) => (
              <div key={index} className="chart-bar">
                <div 
                  className="bar-income"
                  style={{ 
                    height: `${(data.income / maxChartValue) * 150}px`,
                    opacity: data.income > 0 ? 1 : 0
                  }}
                  title={`Доходы: ${formatAmount(data.income)} ₽`}
                ></div>
                <div 
                  className="bar-expense"
                  style={{ 
                    height: `${(data.expense / maxChartValue) * 150}px`,
                    opacity: data.expense > 0 ? 1 : 0
                  }}
                  title={`Расходы: ${formatAmount(data.expense)} ₽`}
                ></div>
                <div className="bar-label">
                  {data.category.length > 8 
                    ? data.category.substring(0, 8) + '...' 
                    : data.category}
                </div>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            <div className="chart-legend-item">
              <div className="chart-legend-color chart-legend-color-income"></div>
              <span>Доходы</span>
            </div>
            <div className="chart-legend-item">
              <div className="chart-legend-color chart-legend-color-expense"></div>
              <span>Расходы</span>
            </div>
          </div>
        </div>
      )}

      {/* Статистика по категориям */}
      <Row className="mt-4">
        <Col lg={8}>
          <Card>
            <Card.Header>
              <h5>📊 Топ категорий</h5>
            </Card.Header>
            <Card.Body>
              {categoryStats.length > 0 ? (
                <div className="category-stats">
                  {categoryStats.map((stat, index) => (
                    <div 
                      key={index} 
                      className="category-item"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="category-info">
                        <span className="category-name">
                          {stat.category}
                          {index < 3 && (
                            <span className={index === 0 ? 'category-rank' : index === 1 ? 'category-rank category-rank-silver' : 'category-rank category-rank-bronze'}>
                              #{index + 1}
                            </span>
                          )}
                        </span>
                        <span className="category-count">
                          {stat.count} {stat.count === 1 ? 'транзакция' : 
                            stat.count >= 2 && stat.count <= 4 ? 'транзакции' : 
                            'транзакций'}
                        </span>
                      </div>
                      <div className="category-amounts">
                        {stat.income > 0 && (
                          <span className="text-success category-amount">
                            ↑ +{formatAmount(stat.income)} ₽
                            {stat.incomePercentage > 0 && (
                              <small className="category-amount-percentage">
                                {stat.incomePercentage.toFixed(0)}%
                              </small>
                            )}
                          </span>
                        )}
                        {stat.expense > 0 && (
                          <span className="text-danger category-amount">
                            ↓ -{formatAmount(stat.expense)} ₽
                            {stat.expensePercentage > 0 && (
                              <small className="category-amount-percentage">
                                {stat.expensePercentage.toFixed(0)}%
                              </small>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">Нет данных для выбранного периода</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card className="avg-stats-card">
            <Card.Header>
              <h5>📈 Средние значения</h5>
            </Card.Header>
            <Card.Body>
              <div className="avg-stats-content">
                <div className="avg-stat-item">
                  <h6 className="avg-stat-label">
                    Средний доход на транзакцию:
                  </h6>
                  <div className="avg-stat-value avg-stat-value-success">
                    {formatAmount(totalStats.avgIncome)} ₽
                  </div>
                </div>
                
                <div className="avg-stat-item">
                  <h6 className="avg-stat-label">
                    Средний расход на транзакцию:
                  </h6>
                  <div className="avg-stat-value avg-stat-value-danger">
                    {formatAmount(totalStats.avgExpense)} ₽
                  </div>
                </div>
                
                <div className="avg-stat-item">
                  <h6 className="avg-stat-label">
                    Соотношение доход/расход:
                  </h6>
                  <div className={`avg-stat-value ${totalStats.income > totalStats.expense ? 'avg-stat-value-success' : 'avg-stat-value-danger'}`}>
                    {totalStats.expense > 0 
                      ? (totalStats.income / totalStats.expense).toFixed(2)
                      : '∞'} : 1
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Statistics;