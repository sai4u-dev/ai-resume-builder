import Select from 'react-select'
import { skillsOptions } from '../constant'

const buildCustomStyles = () => ({
  control: (base, state) => ({
    ...base,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderColor: state.isFocused ? '#8B5CF6' : state.isHovered ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.1)',
    borderWidth: '1px',
    borderRadius: '10px',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(139,92,246,0.15)' : 'none',
    minHeight: '44px',
    cursor: 'pointer',
    transition: 'border-color 0.17s, box-shadow 0.17s',
    '&:hover': { borderColor: 'rgba(167,139,250,0.4)' },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: '#18181D',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
    overflow: 'hidden',
    zIndex: 50,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#8B5CF6' : state.isFocused ? 'rgba(139,92,246,0.12)' : 'transparent',
    color: state.isSelected ? '#ffffff' : '#E4E4E7',
    fontSize: '13px',
    cursor: 'pointer',
    '&:active': { backgroundColor: '#6D28D9' },
  }),
  multiValue: () => ({
    backgroundColor: 'rgba(139,92,246,0.15)',
    borderRadius: '6px',
    border: '1px solid rgba(139,92,246,0.3)',
  }),
  multiValueLabel: (base) => ({ ...base, color: '#C4B5FD', fontSize: '12px', fontWeight: '600', padding: '2px 4px' }),
  multiValueRemove: (base) => ({
    ...base,
    color: '#A78BFA',
    borderRadius: '0 6px 6px 0',
    '&:hover': { backgroundColor: 'rgba(139,92,246,0.25)', color: '#fff' },
  }),
  placeholder: (base) => ({ ...base, color: '#71717A', fontSize: '13px' }),
  input: (base) => ({ ...base, color: '#F5F5F7', fontSize: '13px' }),
  singleValue: (base) => ({ ...base, color: '#F5F5F7' }),
  clearIndicator: (base) => ({ ...base, color: '#71717A', '&:hover': { color: '#A78BFA' }, cursor: 'pointer' }),
  dropdownIndicator: (base, state) => ({ ...base, color: state.isFocused ? '#A78BFA' : '#71717A', '&:hover': { color: '#A78BFA' }, transition: 'color 0.15s' }),
  indicatorSeparator: () => ({ backgroundColor: 'rgba(255,255,255,0.08)' }),
  noOptionsMessage: (base) => ({ ...base, color: '#71717A', fontSize: '12px' }),
})

const MultiSelect = ({ item, inputChange, subsectionKey }) => {
  const skillType = subsectionKey || item.id
  const options = skillsOptions[skillType] || []

  const parseValue = () => {
    if (!item.answer) return []
    let answer = item.answer
    if (typeof answer === 'string') answer = answer.split(',').map((v) => v.trim())
    if (Array.isArray(answer)) {
      return answer.map((val) => {
        if (typeof val === 'object') return val
        const match = options.find((opt) => opt.label === val || opt.value === val)
        return match || { label: val, value: val }
      })
    }
    return []
  }

  const handleChange = (selectedOptions) => {
    const values = selectedOptions ? selectedOptions.map((opt) => opt.value).join(', ') : ''
    inputChange(values, item)
  }

  return (
    <div className="w-full space-y-2">
      <Select
        isMulti
        name={item.id}
        options={options}
        value={parseValue()}
        onChange={handleChange}
        placeholder={`Select ${item.displayQuestion || 'skills'}…`}
        classNamePrefix="rsel"
        styles={buildCustomStyles()}
        isClearable
      />

      {item.answer && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {item.answer.split(',').map((v) => v.trim()).filter(Boolean).map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-2 bg-violet/10 border border-violet/20 px-2.5 py-0.5 rounded-full">
              <span className="w-1 h-1 rounded-full bg-violet-2 inline-block" />
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default MultiSelect
