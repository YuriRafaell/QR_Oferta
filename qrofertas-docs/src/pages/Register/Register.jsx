import { useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import { formatCPF, formatPhone, isValidCPF, isValidEmail, isValidPhone } from '../../lib/auth.js'
import { generateCustomerCode } from '../../lib/coupons.js'
import styles from './Register.module.css'

function Field({ id, label, type = 'text', placeholder, maxLength, value, onChange, error }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>{label}</label>
      <input
        id={id} type={type} placeholder={placeholder} maxLength={maxLength}
        value={value} onChange={onChange}
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        autoComplete={type === 'password' ? 'new-password' : 'off'}
      />
      {error && <p className={styles.errorMsg}>{error}</p>}
    </div>
  )
}

export default function Register({ onSuccess, onLogin, onBack }) {
  const [form, setForm] = useState({ name: '', cpf: '', email: '', phone: '', password: '', confirm: '' })
  const [errors,      setErrors]      = useState({})
  const [globalError, setGlobalError] = useState('')
  const [infoMsg,     setInfoMsg]     = useState('')
  const [loading,     setLoading]     = useState(false)

  const set = (field) => (e) => {
    let value = e.target.value
    if (field === 'cpf')   value = formatCPF(value)
    if (field === 'phone') value = formatPhone(value)
    setForm(f => ({ ...f, [field]: value }))
    setErrors(er => ({ ...er, [field]: '' }))
    setGlobalError('')
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())              e.name     = 'Informe seu nome completo'
    if (!isValidCPF(form.cpf))          e.cpf      = 'CPF inválido'
    if (!isValidEmail(form.email))      e.email    = 'E-mail inválido'
    if (!isValidPhone(form.phone))      e.phone    = 'Telefone inválido'
    if (form.password.length < 6)       e.password = 'Mínimo 6 caracteres'
    if (form.password !== form.confirm) e.confirm  = 'As senhas não coincidem'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setGlobalError('')
    setInfoMsg('')

    const customerCode = generateCustomerCode()

    // 1. Cria usuário no Supabase Auth (customer_code salvo nos metadados)
    const { data, error } = await supabase.auth.signUp({
      email:    form.email.toLowerCase().trim(),
      password: form.password,
      options:  { data: { name: form.name.trim(), customer_code: customerCode } },
    })

    if (error) {
      const msg = error.message.toLowerCase()
      let friendlyMsg
      if (msg.includes('already registered') || msg.includes('already been registered')) {
        friendlyMsg = 'Este e-mail já está cadastrado. Faça login.'
      } else if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('security purposes')) {
        friendlyMsg = 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
      } else {
        friendlyMsg = `Erro ao criar conta: ${error.message}`
      }
      setGlobalError(friendlyMsg)
      setLoading(false)
      return
    }

    if (!data.user) {
      setGlobalError('Erro inesperado. Tente novamente.')
      setLoading(false)
      return
    }

    // Supabase pode exigir confirmação de e-mail (session fica null até confirmar)
    if (!data.session) {
      setLoading(false)
      setInfoMsg('Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login.')
      return
    }

    // 2. Salva dados do cliente na tabela profiles
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id:            data.user.id,
        name:          form.name.trim(),
        cpf:           form.cpf.replace(/\D/g, ''),
        phone:         form.phone.replace(/\D/g, ''),
        customer_code: customerCode,
      })

    setLoading(false)

    if (profileError) {
      // Violação de unique constraint (código 23505)
      if (profileError.code === '23505' || profileError.message.includes('duplicate')) {
        if (profileError.message.includes('cpf')) {
          setGlobalError('Este CPF já está cadastrado.')
        } else if (profileError.message.includes('phone')) {
          setGlobalError('Este telefone já está cadastrado.')
        } else {
          setGlobalError('CPF ou telefone já cadastrado.')
        }
      } else {
        // Perfil não crítico — conta foi criada, login funcionará
        console.warn('Profile insert warning:', profileError.message)
        onSuccess(form.name.trim())
      }
      return
    }

    onSuccess(form.name.trim())
  }

  // Após confirmação de e-mail, usuário deve fazer login
  if (infoMsg) {
    return (
      <div className={styles.page}>
        {onBack && <button className={styles.back} onClick={onBack}>← Voltar</button>}
        <div className={styles.top}>
          <p className={styles.eyebrow}>QR Ofertas</p>
          <h1 className={styles.headline}>QUASE<br />LÁ!</h1>
        </div>
        <div className={styles.infoBox}>
          <p>{infoMsg}</p>
        </div>
        <div className={styles.actions} style={{ marginTop: '2rem' }}>
          <button className={styles.submitBtn} onClick={onLogin}>
            Ir para o Login →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {onBack && <button className={styles.back} onClick={onBack}>← Voltar</button>}

      <div className={styles.top}>
        <p className={styles.eyebrow}>QR Ofertas</p>
        <h1 className={styles.headline}>CRIAR<br />CONTA</h1>
        <p className={styles.sub}>Cadastre-se para pegar cupons de desconto</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Nome completo" placeholder="João Silva"
          value={form.name} onChange={set('name')} error={errors.name} />

        <Field id="cpf" label="CPF" placeholder="000.000.000-00" maxLength={14}
          value={form.cpf} onChange={set('cpf')} error={errors.cpf} />

        <div className={styles.row}>
          <div className={styles.rowField}>
            <label className={styles.label} htmlFor="email">E-mail</label>
            <input id="email" type="email" placeholder="joao@email.com"
              value={form.email} onChange={set('email')}
              maxLength={50} autoComplete="email"
              className={`${styles.input} ${errors.email ? styles.inputError : ''}`} />
            {errors.email && <p className={styles.errorMsg}>{errors.email}</p>}
          </div>
          <div className={styles.rowField}>
            <label className={styles.label} htmlFor="phone">Telefone</label>
            <input id="phone" type="tel" placeholder="(11) 99999-9999" maxLength={15}
              value={form.phone} onChange={set('phone')}
              className={`${styles.input} ${errors.phone ? styles.inputError : ''}`} />
            {errors.phone && <p className={styles.errorMsg}>{errors.phone}</p>}
          </div>
        </div>

        <Field id="password" label="Senha" type="password" placeholder="Mínimo 6 caracteres"
          value={form.password} onChange={set('password')} error={errors.password} />

        <Field id="confirm" label="Confirmar senha" type="password" placeholder="Repita a senha"
          value={form.confirm} onChange={set('confirm')} error={errors.confirm} />

        {globalError && (
          <div className={styles.globalError}><span>✕</span>{globalError}</div>
        )}

        <div className={styles.actions}>
          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? 'Criando conta...' : 'Criar conta →'}
          </button>
          <p className={styles.loginLink}>
            Já tem conta?{' '}
            <button type="button" onClick={onLogin} className={styles.loginLinkBtn}>Entrar</button>
          </p>
        </div>
      </form>
    </div>
  )
}
