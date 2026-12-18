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
  idPrefix?: string
}

export function LocationFields({
  value,
  onChange,
  idPrefix = 'inv',
}: LocationFieldsProps) {
  const distListId = `${idPrefix}-dist-list`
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
        <label className="l" htmlFor={`${idPrefix}-state`}>
          State
        </label>
        <select
          id={`${idPrefix}-state`}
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
        <label className="l" htmlFor={`${idPrefix}-dist`}>
          District
        </label>
        <input
          id={`${idPrefix}-dist`}
          list={distListId}
          autoComplete="off"
          placeholder="Type district"
          value={value.dist}
          onChange={(e) =>
            onChange({ ...value, dist: e.target.value, city: '', cityOther: '' })
          }
        />
        <datalist id={distListId}>
          {districts.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
      </div>
      <div>
        <label className="l" htmlFor={`${idPrefix}-city`}>
          City
        </label>
        <select
          id={`${idPrefix}-city`}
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