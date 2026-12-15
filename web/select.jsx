import React from 'react'
import { ChevronDown } from 'lucide-react'

// Keep the platform picker and keyboard controls. The visible label can wrap
// on narrow screens, unlike the single line drawn by a native select.
export function Select({ value, children, ...props }) {
  const options = React.Children.toArray(children)
  const selected = options.find(
    (o) => String(o.props.value ?? o.props.children) === String(value),
  )
  return (
    <span className="selectBox">
      <span className="selectText" aria-hidden="true">
        {(selected || options[0])?.props.children}
      </span>
      <ChevronDown size={19} aria-hidden="true" />
      <select {...props} value={value}>
        {children}
      </select>
    </span>
  )
}
