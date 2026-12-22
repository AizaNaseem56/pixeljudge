import { useState } from 'react'
import Button from '../ui/Button'
import TextInput from '../ui/TextInput'
import FormError from '../ui/FormError'
import { updateAccount } from '../../utils/accountStore'
import { validateProfile } from '../../utils/validators'
import { getInitials } from '../../utils/formatters'

function ProfileSettings({ account }) {
  const [form, setForm] = useState({ name: account.name, email: account.email, company: account.company })
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const [serverError, setServerError] = useState('')

  const changed =
    form.name !== account.name || form.email !== account.email || form.company !== account.company

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validateProfile(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setServerError('')
    try {
      await updateAccount({ name: form.name.trim(), email: form.email.trim(), company: form.company.trim() })
      setSaved(true)
    } catch (error) {
      setServerError(error.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-plum text-xl font-semibold text-white">
          {getInitials(form.name)}
        </span>
        <div>
          <p className="font-semibold">{account.name}</p>
          <p className="text-sm text-brown/70">{account.email}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextInput label="Full name" name="name" value={form.name} onChange={update} error={errors.name} />
        <TextInput label="Email" name="email" type="email" value={form.email} onChange={update} error={errors.email} />
        <TextInput
          label="Company or school (optional)"
          name="company"
          value={form.company}
          onChange={update}
          placeholder="e.g. Freelance designer"
        />
      </div>

      <FormError message={serverError} />

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={!changed}>Save changes</Button>
        {saved && <span role="status" className="text-sm font-semibold text-plum">✓ Profile saved</span>}
      </div>
    </form>
  )
}

export default ProfileSettings
