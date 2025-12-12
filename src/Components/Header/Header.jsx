import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './Header.css'

function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [scrolled])

  return (
    <header className={`headerContainer ${scrolled ? 'scrolled' : ''}`}>
      <div className="headerInner">
        {/* Логотип */}
        <Link to='/' className="logo">
          <div className="logo-icon">🤖</div>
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
