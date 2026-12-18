import { useMemo } from 'react'
import { INDIAN_STATES } from '../../data/constants'
import { citiesForDistrict, districtsForState } from '../../lib/location'

export type LocationValue = {
  state: string
  dist: string
  city: string
  cityOther: string
}

type LocationFieldsProps = {
  value: LocationValue
  onChange: (next: LocationValue) => void
}

export function LocationFields({ value, onChange }: LocationFieldsProps) {
  const districts = useMemo(
    () => districtsForState(value.state),
    [value.state],
  )
  const cities = useMemo(
    () => citiesForDistrict(value.state, value.dist),
    [value.state, value.dist],
  )

  return (
    <>
      <div>
        <label className="l" htmlFor="inv-state">
          State
        </label>
        <select
          id="inv-state"
          value={value.state}
          onChange={(e) =>
            onChange({ state: e.target.value, dist: '', city: '', cityOther: '' })
          }
        >
          <option value="">Select state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="l" htmlFor="inv-dist">
          District
        </label>
        <input
          id="inv-dist"
          list="inv-dist-list"
          autoComplete="off"
          placeholder="Type district"
          value={value.dist}
          onChange={(e) =>
            onChange({ ...value, dist: e.target.value, city: '', cityOther: '' })
          }
        />
        <datalist id="inv-dist-list">
          {districts.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
      </div>
      <div>
        <label className="l" htmlFor="inv-city">
          City
        </label>
        <select
          id="inv-city"
          value={value.city}
          onChange={(e) => onChange({ ...value, city: e.target.value, cityOther: '' })}
        >
          <option value="">{value.dist ? 'Select city' : 'Enter district first'}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
          {value.dist ? <option value="Other">Other</option> : null}
        </select>
        {value.city === 'Other' ? (
          <input
            style={{ marginTop: 8 }}
            placeholder="Enter city"
            value={value.cityOther}
            onChange={(e) => onChange({ ...value, cityOther: e.target.value })}
          />
        ) : null}
      </div>
    </>
  )
}