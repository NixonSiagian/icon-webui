import { Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Workspace from './pages/Workspace'
import Chat from './pages/Chat'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <nav className="sidebar">
        <div className="logo">⬡ Icon</div>
        <NavLink
          to="/"
          end
          className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
        >
          <span className="nav-icon">◫</span>
          Dashboard
        </NavLink>
        <NavLink
          to="/workspace"
          className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
        >
          <span className="nav-icon">⬡</span>
          Workspace
        </NavLink>
        <NavLink
          to="/chat"
          className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
        >
          <span className="nav-icon">✦</span>
          Chat
        </NavLink>
      </nav>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </main>
    </div>
  )
}
