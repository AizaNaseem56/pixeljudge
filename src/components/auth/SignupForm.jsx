import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import TextInput from '../ui/TextInput'
import PasswordInput from '../ui/PasswordInput'
import FormError from '../ui/FormError'
import AuthDivider from './AuthDivider'
import SocialLoginButton from './SocialLoginButton'
import { validateSignup } from '../../utils/validators'
import { signup } from '../../utils/accountStore'

const emptyForm = { name: '', email: '', password: '', confirmPassword: '' }

function SignupForm() {
  const navigate = useNavigate()
  const [values, setValues] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateSignup(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setLoading(true)
    setServerError('')
    try {
      await signup(values.name, values.email, values.password)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setServerError(error.message)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <TextInput
        label="Full name"
        name="name"
        placeholder="Aiza Khan"
        value={values.name}
        onChange={handleChange}
        error={errors.name}
      />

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
        placeholder="At least 8 characters"
        value={values.password}
        onChange={handleChange}
        error={errors.password}
      />

      <PasswordInput
        label="Confirm password"
        name="confirmPassword"
        placeholder="Type the password again"
        value={values.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
      />

      <FormError message={serverError} />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Creating account…' : 'Create account'}
      </Button>

      <AuthDivider />
      <SocialLoginButton label="Sign up with Google" />
    </form>
  )
}

export default SignupForm
