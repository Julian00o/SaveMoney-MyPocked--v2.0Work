import { RouterProvider } from 'react-router-dom'
import myRouter from './router'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <div className="app-content">
        <RouterProvider router={myRouter} />
      </div>
    </div>
  )
}

export default App
