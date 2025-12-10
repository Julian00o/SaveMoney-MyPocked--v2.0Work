import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' ? 'active' : '';
    }
    return location.pathname.startsWith(path) ? 'active' : '';
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Кнопка открытия/закрытия */}
      <button 
        className={`sidebar-toggle ${isOpen ? 'open' : ''}`}
        onClick={toggleSidebar}
        aria-label={isOpen ? 'Закрыть меню' : 'Открыть меню'}
      >
        <span className="toggle-icon">{isOpen ? '✕' : '☰'}</span>
      </button>

      {/* Боковая панель */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-card">
          <div className="sidebar-header">
            <h3 className="sidebar-title">Навигация</h3>
            <button 
              className="sidebar-close"
              onClick={toggleSidebar}
              aria-label="Закрыть"
            >
              ✕
            </button>
          </div>
          
          <nav className="sidebar-nav">
            <Link 
              to="/" 
              className={`sidebar-link ${isActive('/')}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="sidebar-icon">🏠</span>
              <span className="sidebar-text">Главная</span>
            </Link>
            
            <Link 
              to="/statistics" 
              className={`sidebar-link ${isActive('/statistics')}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="sidebar-icon">📊</span>
              <span className="sidebar-text">Статистика</span>
            </Link>
            
            <Link 
              to="/plans" 
              className={`sidebar-link ${isActive('/plans')}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="sidebar-icon">🎯</span>
              <span className="sidebar-text">Цели</span>
            </Link>
            
            <Link 
              to="/budgets" 
              className={`sidebar-link ${isActive('/budgets')}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="sidebar-icon">💰</span>
              <span className="sidebar-text">Бюджеты</span>
            </Link>
            
            <Link 
              to="/info" 
              className={`sidebar-link ${isActive('/info')}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="sidebar-icon">💡</span>
              <span className="sidebar-text">Помощник</span>
            </Link>
          </nav>
        </div>
      </aside>

      {/* Overlay для закрытия при клике вне панели */}
      {isOpen && (
        <div 
          className="sidebar-overlay"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
}

export default Sidebar;

