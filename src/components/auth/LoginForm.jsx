import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import TextInput from '../ui/TextInput'
import PasswordInput from '../ui/PasswordInput'
import FormError from '../ui/FormError'
import AuthDivider from './AuthDivider'
import SocialLoginButton from './SocialLoginButton'
import { validateLogin } from '../../utils/validators'
import { login } from '../../utils/accountStore'

function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateLogin(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setLoading(true)
    setServerError('')
    try {
      const user = await login(values.email, values.password)
      const home = user.role === 'admin' ? '/admin' : '/dashboard'
      navigate(location.state?.from ?? home, { replace: true })
    } catch (error) {
      setServerError(error.message)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <TextInput
        label="Email"
        name="email"
        type="email"
        placeholder="you@example.com"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
      />

      <PasswordInput
        label="Password"
        name="password"
        placeholder="Enter your password"
        value={values.password}
        onChange={handleChange}
        error={errors.password}
      />

      <div className="text-right text-sm">
        <a href="#" className="font-medium text-plum hover:underline">
          Forgot password?
        </a>
      </div>

      <FormError message={serverError} />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Logging in…' : 'Log in'}
      </Button>

      <div className="rounded-lg bg-cream p-3 text-xs text-brown/80">
        <p className="font-semibold">Demo accounts (after running the seed script)</p>
        <p>User: sara@example.com / Password@123</p>
        <p>Admin: admin@pixeljudge.com / Admin@123</p>
      </div>

      <AuthDivider />
      <SocialLoginButton label="Continue with Google" />
    </form>
  )
}

export default LoginForm
