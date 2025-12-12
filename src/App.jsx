// import { RouterProvider } from 'react-router-dom'
// import myRouter from './router'
// import './App.css'

// function App() {
//   return (
//     <div className="app-container">
//       <div className="app-content">
//         <RouterProvider router={myRouter} />
//       </div>
//     </div>
//   )
// }

// export default App



import { RouterProvider, useNavigate } from 'react-router-dom'
import myRouter from './router'
import { useEffect, useState } from 'react'
import './App.css'

// Создаем отдельный компонент для кнопки переключения темы
function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    return savedTheme || (prefersDark ? 'dark' : 'light')
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
    
    // Добавляем плавное переключение
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease'
  }, [theme])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    
    // Анимация переключения
    document.body.style.opacity = '0.9'
    setTimeout(() => {
      document.body.style.opacity = '1'
    }, 150)
  }

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle-btn"
      aria-label={theme === 'light' ? 'Включить темную тему' : 'Включить светлую тему'}
      title={theme === 'light' ? 'Темная тема' : 'Светлая тема'}
    >
      <div className="theme-toggle-inner">
        {theme === 'light' ? (
          <>
            <span className="theme-icon">🌙</span>
            <span className="theme-text">Темная</span>
          </>
        ) : (
          <>
            <span className="theme-icon">☀️</span>
            <span className="theme-text">Светлая</span>
          </>
        )}
      </div>
    </button>
  )
}

// Компонент для отображения текущего пути/навигации (опционально)
function CurrentRouteInfo() {
  const navigate = useNavigate()
  
  return (
    <div className="current-route-info">
      <button 
        onClick={() => navigate(-1)}
        className="btn-back"
        title="Назад"
      >
        ←
      </button>
      <div className="route-path">
        {/* Здесь можно добавить отображение текущего пути */}
      </div>
    </div>
  )
}

function App() {
  return (
    <div className="app-container">
      <ThemeToggle />
      {/* 
        Если нужно добавить навигацию/инфо о текущем пути,
        раскомментируйте следующий блок:
        
        <CurrentRouteInfo />
      */}
      <div className="app-content">
        <RouterProvider router={myRouter} />
      </div>
    </div>
  )
}

export default App