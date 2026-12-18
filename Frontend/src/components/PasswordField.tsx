import { useId, useState } from 'react'
import { iconTip } from '../lib/iconTip'
import { IconEye, IconEyeSlash } from './icons'

type PasswordFieldProps = {
  id?: string
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
}

export function PasswordField({
  id: idProp,
  label,
  placeholder,
  value,
  onChange,
}: PasswordFieldProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const [visible, setVisible] = useState(false)
  const toggleTip = visible ? 'Hide password' : 'Show password'

  return (
    <>
      <label className="l" htmlFor={id}>
        {label}
      </label>
      <div className="pwf">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={label === 'Confirm password' ? 'new-password' : 'current-password'}
        />
        <button
          type="button"
          {...iconTip(toggleTip)}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <IconEyeSlash /> : <IconEye />}
        </button>
      </div>
    </>
  )
}
