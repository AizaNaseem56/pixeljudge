import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import PasswordInput from '../ui/PasswordInput'
import FormError from '../ui/FormError'
import { changePassword, deleteAccount, logout } from '../../utils/accountStore'
import { validatePasswordChange } from '../../utils/validators'

const emptyForm = { current: '', next: '', confirm: '' }

function SecuritySettings() {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const [serverError, setServerError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validatePasswordChange(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setServerError('')
    try {
      await changePassword(form.current, form.next)
      setForm(emptyForm)
      setSaved(true)
    } catch (error) {
      setServerError(error.message)
    }
  }

  async function handleDeleteAccount() {
    try {
      await deleteAccount()
      logout()
      navigate('/', { replace: true })
    } catch (error) {
      setServerError(error.message)
      setDeleteOpen(false)
    }
  }


  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-4">
        <h3 className="font-semibold">Change password</h3>
        <PasswordInput label="Current password" name="current" value={form.current} onChange={update} error={errors.current} />
        <PasswordInput label="New password" name="next" value={form.next} onChange={update} error={errors.next} />
        <PasswordInput label="Confirm new password" name="confirm" value={form.confirm} onChange={update} error={errors.confirm} />
        <FormError message={serverError} />
        <div className="flex items-center gap-3">
          <Button type="submit">Update password</Button>
          {saved && <span role="status" className="text-sm font-semibold text-plum">✓ Password updated</span>}
        </div>
      </form>

      <section className="rounded-xl border-2 border-red-200 p-5">
        <h3 className="font-semibold text-red-800">Danger zone</h3>
        <p className="mt-1 text-sm text-brown/75">
          Deleting your account removes your profile, reports, messages and subscription from the database. This cannot be undone.
        </p>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
        >
          Delete account
        </button>
      </section>

      <ConfirmDialog
        open={deleteOpen}
        danger
        title="Delete your account?"
        message="All your reports and settings will be permanently removed. Type DELETE to confirm."
        confirmLabel="Delete account"
        onConfirm={() => confirmText === 'DELETE' && handleDeleteAccount()}
        onCancel={() => {
          setDeleteOpen(false)
          setConfirmText('')
        }}
      >
        <label className="block text-sm">
          <span className="sr-only">Type DELETE to confirm</span>
          <input
            value={confirmText}
            onChange={event => setConfirmText(event.target.value)}
            placeholder="DELETE"
            className="w-full rounded-lg border border-brown/40 px-3 py-2 font-mono outline-none focus:ring-2 focus:ring-red-700"
          />
        </label>
        {confirmText && confirmText !== 'DELETE' && (
          <p className="mt-1 text-xs text-red-700">Type DELETE in capital letters.</p>
        )}
      </ConfirmDialog>
    </div>
  )
}

export default SecuritySettings
