import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { IndianRupee, LogOut, Mountain, Plus, ShieldCheck } from 'lucide-react'
import { apiRequest, clearSession, getSavedUser, saveSession } from './api/client'
import './index.css'

const emptyPayment = {
  traveler_name: '',
  package_name: 'Kodaikanal Misty Hills Weekend',
  amount: '',
  status: 'pending',
  payment_method: 'UPI',
  notes: '',
}

function App() {
  const [mode, setMode] = useState('login')
  const [user, setUser] = useState(getSavedUser())
  const [authForm, setAuthForm] = useState({ full_name: '', email: '', password: '' })
  const [paymentForm, setPaymentForm] = useState(emptyPayment)
  const [payments, setPayments] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const totalPaid = useMemo(
    () => payments.filter((payment) => payment.status === 'paid').reduce((sum, payment) => sum + payment.amount, 0),
    [payments],
  )

  useEffect(() => {
    if (!user) return
    apiRequest('/payments')
      .then(setPayments)
      .catch((error) => setMessage(error.message))
  }, [user])

  async function handleAuth(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      let data
      if (mode === 'register') {
        data = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(authForm) })
      } else {
        const formData = new FormData()
        formData.append('username', authForm.email)
        formData.append('password', authForm.password)
        data = await apiRequest('/auth/login', { method: 'POST', body: formData })
      }
      saveSession(data)
      setUser(data.user)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handlePayment(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const data = await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify({ ...paymentForm, amount: Number(paymentForm.amount) }),
      })
      setPayments((current) => [data, ...current])
      setPaymentForm(emptyPayment)
      setMessage('Payment recorded successfully.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    clearSession()
    setUser(null)
    setPayments([])
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <section className="w-full max-w-md rounded-3xl bg-white/90 p-8 shadow-2xl ring-1 ring-emerald-100">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-pine text-white">
              <Mountain size={34} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Kodaikanal Travelogue</h1>
            <p className="mt-2 text-slate-600">Payment Manager with secure JWT access</p>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <input className="w-full rounded-xl border p-3" placeholder="Full name" value={authForm.full_name} onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })} />
            )}
            <input className="w-full rounded-xl border p-3" type="email" placeholder="Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
            <input className="w-full rounded-xl border p-3" type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
            {message && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">{message}</p>}
            <button disabled={loading} className="w-full rounded-xl bg-pine py-3 font-semibold text-white disabled:opacity-60">
              {loading ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Log in'}
            </button>
          </form>
          <button className="mt-4 w-full text-sm font-semibold text-pine" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Need an account? Register' : 'Already registered? Log in'}
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8 flex flex-col justify-between gap-4 rounded-3xl bg-pine p-6 text-white shadow-xl md:flex-row md:items-center">
        <div>
          <p className="flex items-center gap-2 text-emerald-100"><ShieldCheck size={18} /> Signed in as {user.full_name}</p>
          <h1 className="mt-2 text-4xl font-bold">Kodaikanal Travelogue Payment Manager</h1>
        </div>
        <button onClick={logout} className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 font-semibold hover:bg-white/25"><LogOut size={18} /> Logout</button>
      </header>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        <form onSubmit={handlePayment} className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-100">
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-slate-900"><Plus /> Add payment</h2>
          <div className="space-y-4">
            {['traveler_name', 'package_name', 'amount', 'payment_method'].map((field) => (
              <input key={field} className="w-full rounded-xl border p-3" type={field === 'amount' ? 'number' : 'text'} step="0.01" placeholder={field.replace('_', ' ')} value={paymentForm[field]} onChange={(e) => setPaymentForm({ ...paymentForm, [field]: e.target.value })} />
            ))}
            <select className="w-full rounded-xl border p-3" value={paymentForm.status} onChange={(e) => setPaymentForm({ ...paymentForm, status: e.target.value })}>
              <option value="pending">Pending</option><option value="paid">Paid</option><option value="refunded">Refunded</option><option value="cancelled">Cancelled</option>
            </select>
            <textarea className="w-full rounded-xl border p-3" placeholder="Notes" value={paymentForm.notes} onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })} />
            <button disabled={loading} className="w-full rounded-xl bg-pine py-3 font-semibold text-white disabled:opacity-60">Save payment</button>
          </div>
          {message && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        </form>

        <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-100">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Payments</h2>
            <div className="rounded-2xl bg-mist px-4 py-2 font-bold text-pine"><IndianRupee className="inline" size={16} /> {totalPaid.toFixed(2)} paid</div>
          </div>
          <div className="space-y-3">
            {payments.length === 0 && <p className="rounded-2xl bg-slate-50 p-5 text-slate-500">No payments yet.</p>}
            {payments.map((payment) => (
              <article key={payment.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
                  <div><h3 className="font-bold text-slate-900">{payment.traveler_name}</h3><p className="text-sm text-slate-500">{payment.package_name} • {payment.payment_method}</p></div>
                  <div className="text-right"><p className="font-bold text-slate-900">₹{payment.amount.toFixed(2)}</p><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-pine">{payment.status}</span></div>
                </div>
                {payment.notes && <p className="mt-3 text-sm text-slate-600">{payment.notes}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
