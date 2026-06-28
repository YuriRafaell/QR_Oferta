import { useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import styles from './Login.module.css'

export default function Login({ onSuccess, onRegister, onBack }) {
  const [email,       setEmail]       = useState('')
  const [password,    setPassword]    = useState('')
  const [errors,      setErrors]      = useState({})
  const [globalError, setGlobalError] = useState('')
  const [loading,     setLoading]     = useState(false)

  const validate = () => {
    const e = {}
    if (!email.trim())    e.email    = 'Informe seu e-mail'
    if (!password)        e.password = 'Informe sua senha'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    setGlobalError('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email:    email.toLowerCase().trim(),
      password,
    })

    setLoading(false)

    if (error) {
      setGlobalError('E-mail ou senha incorretos.')
      return
    }

    onSuccess(data.user.user_metadata?.name || data.user.email)
  }

  return (
    <div className={styles.page}>
      {onBack && (
        <button className={styles.back} onClick={onBack}>← Voltar</button>
      )}

      <div className={styles.top}>
        <p className={styles.eyebrow}>QR Ofertas</p>
        <h1 className={styles.headline}>BEM-VINDO<br />DE VOLTA</h1>
        <p className={styles.sub}>Entre para pegar seu cupom de desconto</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="email">E-mail</label>
          <input
            id="email" type="email" placeholder="joao@email.com"
            value={email} maxLength={50}
            onChange={e => { setEmail(e.target.value); setErrors({}); setGlobalError('') }}
            className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
            autoComplete="email" inputMode="email"
          />
          {errors.email && <p className={styles.errorMsg}>{errors.email}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="password">Senha</label>
          <input
            id="password" type="password" placeholder="Sua senha"
            value={password}
            onChange={e => { setPassword(e.target.value); setErrors({}); setGlobalError('') }}
            className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
            autoComplete="current-password"
          />
          {errors.password && <p className={styles.errorMsg}>{errors.password}</p>}
        </div>

        {globalError && (
          <div className={styles.globalError}><span>✕</span>{globalError}</div>
        )}

        <div className={styles.actions}>
          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? 'Entrando...' : 'Entrar →'}
          </button>
          <p className={styles.registerLink}>
            Não tem conta?{' '}
            <button type="button" onClick={onRegister} className={styles.registerLinkBtn}>
              Criar conta
            </button>
          </p>
        </div>
      </form>
    </div>
  )
}
