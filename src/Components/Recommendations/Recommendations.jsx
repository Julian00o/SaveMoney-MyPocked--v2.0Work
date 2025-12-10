import { useMemo } from 'react';
import { Card, Alert, ListGroup } from 'react-bootstrap';
import { formatAmount } from '../../utils/currencyFormatter';
import { EXPENSE_CATEGORIES } from '../../utils/categories';
import './Recommendations.css';

/**
 * Компонент умных рекомендаций на основе данных пользователя
 */
function Recommendations({ transactions, goals, budgets }) {
  const recommendations = useMemo(() => {
    const recs = [];
    
    if (!transactions || transactions.length === 0) {
      return [{
        type: 'info',
        icon: '💡',
        title: 'Начните вести учет',
        message: 'Добавьте свои первые транзакции, чтобы получить персональные рекомендации'
      }];
    }

    // Анализ доходов и расходов
    const incomeTransactions = transactions.filter(t => t.type === 'income');
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    
    const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;
    const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

    // Рекомендация 1: Высокий процент расходов
    if (expenseRatio > 90) {
      recs.push({
        type: 'danger',
        icon: '⚠️',
        title: 'Высокие расходы',
        message: `Вы тратите ${expenseRatio.toFixed(0)}% дохода. Рекомендуем сократить расходы до 70-80% для создания финансовой подушки.`,
        action: 'Проверьте категории расходов и найдите возможности для экономии'
      });
    }

    // Рекомендация 2: Отрицательный баланс
    if (balance < 0) {
      recs.push({
        type: 'danger',
        icon: '🚨',
        title: 'Отрицательный баланс',
        message: `Ваш баланс отрицательный: ${formatAmount(Math.abs(balance))} ₽. Необходимо сократить расходы или увеличить доходы.`,
        action: 'Пересмотрите свои расходы и найдите способы экономии'
      });
    }

    // Анализ по категориям расходов
    const categoryExpenses = {};
    expenseTransactions.forEach(t => {
      const category = t.category || 'Прочее';
      categoryExpenses[category] = (categoryExpenses[category] || 0) + t.amount;
    });

    // Рекомендация 3: Большие траты на одну категорию
    const maxCategory = Object.entries(categoryExpenses)
      .sort((a, b) => b[1] - a[1])[0];
    
    if (maxCategory && maxCategory[1] > totalIncome * 0.4) {
      recs.push({
        type: 'warning',
        icon: '📊',
        title: 'Большие траты на категорию',
        message: `Вы тратите ${((maxCategory[1] / totalIncome) * 100).toFixed(0)}% дохода на "${maxCategory[0]}". Это может быть слишком много.`,
        action: `Попробуйте сократить расходы на "${maxCategory[0]}" или установить лимит в бюджете`
      });
    }

    // Рекомендация 4: Отсутствие финансовых целей
    const activeGoals = goals ? goals.filter(g => !g.completed) : [];
    if (activeGoals.length === 0 && totalIncome > 0) {
      recs.push({
        type: 'info',
        icon: '🎯',
        title: 'Создайте финансовую цель',
        message: 'У вас нет активных финансовых целей. Создайте цель, чтобы начать накапливать деньги.',
        action: 'Перейдите на страницу "Планы" и создайте свою первую цель'
      });
    }

    // Рекомендация 5: Распределение дохода на цели
    if (activeGoals.length > 0 && totalIncome > 0) {
      const totalGoalTarget = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
      const totalGoalCurrent = activeGoals.reduce((sum, g) => sum + g.currentAmount, 0);
      const goalProgress = totalGoalTarget > 0 ? (totalGoalCurrent / totalGoalTarget) * 100 : 0;
      
      if (goalProgress < 10) {
        recs.push({
          type: 'info',
          icon: '💰',
          title: 'Начните откладывать на цели',
          message: `У вас есть ${activeGoals.length} ${activeGoals.length === 1 ? 'цель' : 'целей'}, но прогресс только ${goalProgress.toFixed(0)}%.`,
          action: 'Используйте функцию распределения дохода при добавлении транзакции "Доход"'
        });
      }
    }

    // Рекомендация 6: Близкие к завершению цели
    if (activeGoals.length > 0) {
      const nearCompletionGoals = activeGoals.filter(g => {
        const progress = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
        return progress >= 80 && progress < 100;
      });
      
      if (nearCompletionGoals.length > 0) {
        recs.push({
          type: 'success',
          icon: '🎉',
          title: 'Почти достигнуто!',
          message: `У вас ${nearCompletionGoals.length} ${nearCompletionGoals.length === 1 ? 'цель близка' : 'целей близки'} к завершению. Продолжайте в том же духе!`,
          action: nearCompletionGoals.map(g => g.title).join(', ')
        });
      }
    }

    // Рекомендация 7: Отсутствие бюджетов
    if ((!budgets || budgets.length === 0) && expenseTransactions.length > 5) {
      recs.push({
        type: 'info',
        icon: '📋',
        title: 'Создайте бюджеты',
        message: 'Установите лимиты на категории расходов, чтобы лучше контролировать свои траты.',
        action: 'Перейдите на страницу "Бюджеты" и создайте свой первый бюджет'
      });
    }

    // Рекомендация 8: Превышение бюджета
    if (budgets && budgets.length > 0) {
      const currentMonth = new Date();
      const monthKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
      
      const monthExpenses = {};
      expenseTransactions
        .filter(t => t.date)
        .forEach(t => {
          const tDate = new Date(t.date);
          const tMonth = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
          if (tMonth === monthKey) {
            const category = t.category || 'Прочее';
            monthExpenses[category] = (monthExpenses[category] || 0) + t.amount;
          }
        });

      budgets.forEach(budget => {
        const spent = monthExpenses[budget.category] || 0;
        const percentage = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0;
        
        if (percentage >= 100) {
          recs.push({
            type: 'danger',
            icon: '🚨',
            title: 'Превышен бюджет',
            message: `Вы превысили лимит на категорию "${budget.category}" на ${formatAmount(spent - budget.monthlyLimit)} ₽.`,
            action: 'Пересмотрите расходы на эту категорию или увеличьте лимит'
          });
        } else if (percentage >= 80) {
          recs.push({
            type: 'warning',
            icon: '⚠️',
            title: 'Приближение к лимиту',
            message: `Вы использовали ${percentage.toFixed(0)}% бюджета на категорию "${budget.category}".`,
            action: 'Будьте осторожны с расходами на эту категорию до конца месяца'
          });
        }
      });
    }

    // Рекомендация 9: Экономия
    if (balance > 0 && totalIncome > 0) {
      const savingsRate = (balance / totalIncome) * 100;
      if (savingsRate < 10) {
        recs.push({
          type: 'info',
          icon: '💵',
          title: 'Низкая норма сбережений',
          message: `Вы откладываете только ${savingsRate.toFixed(0)}% дохода. Рекомендуется откладывать минимум 10-20%.`,
          action: 'Попробуйте увеличить процент откладываемых средств'
        });
      } else if (savingsRate >= 20) {
        recs.push({
          type: 'success',
          icon: '✅',
          title: 'Отличная норма сбережений!',
          message: `Вы откладываете ${savingsRate.toFixed(0)}% дохода. Продолжайте в том же духе!`,
          action: 'Рассмотрите возможность инвестирования части сбережений'
        });
      }
    }

    return recs.slice(0, 5); // Показываем топ-5 рекомендаций
  }, [transactions, goals, budgets]);

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <Card className="recommendations-card">
      <Card.Header>
        <h5 className="recommendations-header">
          <span>💡</span>
          Умные рекомендации
        </h5>
      </Card.Header>
      <Card.Body>
        <ListGroup variant="flush">
          {recommendations.map((rec, index) => (
            <ListGroup.Item 
              key={index}
              className="recommendation-item"
            >
              <Alert variant={rec.type}>
                <div className="recommendation-content">
                  <span className="recommendation-icon">{rec.icon}</span>
                  <div className="recommendation-text">
                    <h6 className="recommendation-title">{rec.title}</h6>
                    <p className="recommendation-message">
                      {rec.message}
                    </p>
                    {rec.action && (
                      <small className="recommendation-action">
                        💡 {rec.action}
                      </small>
                    )}
                  </div>
                </div>
              </Alert>
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
}

export default Recommendations;
