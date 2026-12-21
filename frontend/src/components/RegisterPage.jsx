
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Cpu, ArrowLeft, User, Mail, Lock, Eye, EyeOff, Sparkles,
  ArrowRight, CheckCircle2, AlertCircle
} from 'lucide-react'

export default function RegisterPage({ onNavigate }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [registerSuccess, setRegisterSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleRegister = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!fullName || !email || !password || !confirmPassword) {
      setErrorMessage('Please fill in all required fields.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.')
      return
    }

    if (!agreeTerms) {
      setErrorMessage('Please agree to the Terms of Service & Privacy Policy.')
      return
    }

    try {
      setIsLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName,
            email,
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      if (data.token) {
        localStorage.setItem('token', data.token)
      }

      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user))
      }

      setRegisterSuccess(true)

    } catch (error) {
      setErrorMessage(
        error.message || 'Unable to connect to server.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen text-white relative flex items-center justify-center overflow-x-hidden p-4 sm:p-6 bg-[#08080F]">

      <div
        className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full pointer-events-none filter blur-[140px] opacity-25"
        style={{ background: '#FF2D78' }}
      />

      <div
        className="absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full pointer-events-none filter blur-[140px] opacity-25"
        style={{ background: '#9C27F4' }}
      />

      <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg mx-auto py-6">

        <div className="flex items-center justify-between mb-5">

          <button
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white glass px-3.5 py-1.5 rounded-xl"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <ArrowLeft size={14} />
            Back to Home
          </button>

          <span className="text-xs text-gray-400">
            Already registered?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="text-[#00E5FF] font-bold hover:underline"
            >
              Sign In
            </button>
          </span>

        </div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl p-7 sm:p-9 shadow-2xl relative overflow-hidden"
          style={{
            border: '1px solid rgba(255, 45, 120, 0.25)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
            background: 'linear-gradient(135deg, rgba(255,45,120,0.06), rgba(156,39,244,0.08), rgba(8,8,15,0.92))'
          }}
        >

          <div className="text-center mb-6">

            <div
              className="rounded-2xl mx-auto flex items-center justify-center mb-3.5"
              style={{
                background: 'linear-gradient(135deg, #FF2D78, #9C27F4)',
                width: 52,
                height: 52
              }}
            >
              <Cpu size={26} color="white" />
            </div>

            <h1 className="text-2xl font-black text-white mb-1">
              Create Your <span className="gradient-text">Skills Pulse</span> Account
            </h1>

            <p className="text-xs text-gray-400">
              Join 120,000+ members discovering future opportunities
            </p>

          </div>

          {registerSuccess ? (

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 rounded-2xl text-center glass"
              style={{
                border: '1px solid rgba(0,230,118,0.4)',
                background: 'rgba(0,230,118,0.08)'
              }}
            >

              <CheckCircle2 size={46} className="text-[#00E676] mx-auto mb-3" />

              <h2 className="text-xl font-bold mb-2">
                Account Created Successfully!
              </h2>

              <p className="text-xs text-gray-300 mb-5">
                Welcome to Skills Pulse, <strong>{fullName}</strong>.
                Your account has been registered successfully.
              </p>

              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full py-3 rounded-xl font-bold text-black text-xs flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #00E676, #00E5FF)'
                }}
              >
                Go to Platform Dashboard
                <ArrowRight size={14} />
              </button>

            </motion.div>

          ) : (

            <form onSubmit={handleRegister} className="space-y-3.5">

              {errorMessage && (
                <div
                  className="p-3 rounded-xl text-xs text-red-300 flex items-center gap-2"
                  style={{
                    background: 'rgba(255,45,120,0.15)',
                    border: '1px solid rgba(255,45,120,0.3)'
                  }}
                >
                  <AlertCircle size={15} />
                  {errorMessage}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-300 mb-1 block">
                  Full Name
                </label>

                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white glass placeholder-gray-500"
                    style={{
                      border: '1px solid rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.03)'
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 mb-1 block">
                  Email Address
                </label>

                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white glass placeholder-gray-500"
                    style={{
                      border: '1px solid rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.03)'
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 mb-1 block">
                  Password (min 6 characters)
                </label>

                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create secure password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm text-white glass"
                    style={{
                      border: '1px solid rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.03)'
                    }}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 mb-1 block">
                  Confirm Password
                </label>

                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white glass"
                    style={{
                      border: '1px solid rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.03)'
                    }}
                    required
                  />
                </div>
              </div>

              <label className="flex items-start gap-2 text-xs text-gray-400">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#FF2D78]"
                />
                <span>
                  I agree to the Terms of Service and Privacy Policy.
                </span>
              </label>

              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 mt-4"
                style={{
                  background: 'linear-gradient(135deg, #FF2D78, #9C27F4)'
                }}
              >
                {isLoading ? (
                  'Creating Account...'
                ) : (
                  <>
                    <Sparkles size={16} />
                    Create Account
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>

            </form>

          )}

          {!registerSuccess && (
            <div className="mt-5 text-center text-xs text-gray-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-bold text-[#FF2D78] hover:underline"
              >
                Sign In here
              </button>
            </div>
          )}

        </motion.div>
      </div>
    </div>
  )
}
