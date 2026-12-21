 
import React, { useState, useEffect } from 'react'

import LandingPage from './components/LandingPage'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import Dashboard from './components/Dashboard'
import AdminDashboard from './components/AdminDashboard'

// Check whether the user is logged in
const isAuthenticated = () => {
  return Boolean(localStorage.getItem('token'))
}

// Get page from URL hash
const getPageFromHash = () => {
  const hash = window.location.hash.toLowerCase()

  if (hash === '#/login' || hash === '#login') return 'login'
  if (hash === '#/register' || hash === '#register') return 'register'
  if (hash === '#/dashboard' || hash === '#dashboard') return 'dashboard'
  if (hash === '#/admin' || hash === '#admin') return 'admin'

  return 'landing'
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing')

  // Handle direct URL access and browser refresh
  useEffect(() => {
    const handleHashChange = () => {
      let page = getPageFromHash()

      // Protect dashboard and admin pages
      if (
        (page === 'dashboard' || page === 'admin') &&
        !isAuthenticated()
      ) {
        page = 'login'
        window.location.hash = '#/login'
      }

      setCurrentPage(page)
    }

    handleHashChange()

    window.addEventListener('hashchange', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  // Navigate between pages
  const handleNavigate = (page) => {
    // Prevent access without login
    if (
      (page === 'dashboard' || page === 'admin') &&
      !isAuthenticated()
    ) {
      page = 'login'
    }

    setCurrentPage(page)

    if (page === 'login') {
      window.location.hash = '#/login'
    } else if (page === 'register') {
      window.location.hash = '#/register'
    } else if (page === 'dashboard') {
      window.location.hash = '#/dashboard'
    } else if (page === 'admin') {
      window.location.hash = '#/admin'
    } else {
      window.location.hash = ''
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-[#08080F] text-white">

      {currentPage === 'admin' && (
        <AdminDashboard onNavigate={handleNavigate} />
      )}

      {currentPage === 'dashboard' && (
        <Dashboard onNavigate={handleNavigate} />
      )}

      {currentPage === 'login' && (
        <LoginPage onNavigate={handleNavigate} />
      )}

      {currentPage === 'register' && (
        <RegisterPage onNavigate={handleNavigate} />
      )}

      {currentPage === 'landing' && (
        <LandingPage onNavigate={handleNavigate} />
      )}

    </div>
  )
}
