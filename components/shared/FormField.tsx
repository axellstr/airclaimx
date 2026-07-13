import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react'

import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  /** Id applied to the form control and used to link label + error. */
  id: string
  label: ReactNode
  /** Optional element rendered on the right side of the label row. */
  labelExtra?: ReactNode
  error?: string
  className?: string
  children: ReactElement
}

/**
 * Standard field wrapper: label, control, and error message with
 * consistent spacing and aria wiring (aria-invalid + aria-describedby).
 */
export function FormField({
  id,
  label,
  labelExtra,
  error,
  className,
  children,
}: FormFieldProps) {
  const errorId = `${id}-error`

  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      })
    : children

  return (
    <div className={cn('space-y-1.5', className)}>
      {labelExtra ? (
        <div className="flex items-center justify-between">
          <Label htmlFor={id}>{label}</Label>
          {labelExtra}
        </div>
      ) : (
        <Label htmlFor={id}>{label}</Label>
      )}
      {control}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
