import React from 'react'
import { Link } from 'react-router-dom'
import './Header.css'

function Header() {
  return (
    <header className="headerContainer">
      <div className="headerInner">
        {/* Логотип */}
        <Link to='/' className="logo">
          <div className="logo-icon">₽</div>
          <h1>
            SaveMoney{' '}
            <span className="logo-version">v2.0</span>
          </h1>
        </Link>
      </div>
    </header>
  )
}

export default Header
