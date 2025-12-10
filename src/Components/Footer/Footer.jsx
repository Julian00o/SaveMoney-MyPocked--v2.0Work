import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Footer.css'

function Footer() {
  const location = useLocation()

  // Определение активной страницы
  const isActive = (path) => {
    return location.pathname === path ? 'active' : ''
  }

  return (
    <footer className="footerContainer">
      <div className="footerInner"> 
        <div className="footerRight">
          <Link 
            to='/' 
            className={isActive('/')}
            title="Главная панель управления"
          >
            Главная
          </Link>
          
          <Link 
            to='/info' 
            className={isActive('/info')}
            title="Информация о системе"
          >
            Информация
          </Link>
          
          <Link 
            to='/plans' 
            className={isActive('/plans')}
            title="Планы и цели"
          >
            Планы
          </Link>
          
          <Link 
            to='/statistics' 
            className={isActive('/statistics')}
            title="Статистика и аналитика"
          >
            Статистика
          </Link>
          
          <Link 
            to='/budgets' 
            className={isActive('/budgets')}
            title="Бюджетирование"
          >
            Бюджеты
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
