import * as React from 'react'
import { cn } from '@/lib/utils'

export type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement>

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ className, ...props }, ref) => {
  return (
    <input
      type="checkbox"
      ref={ref}
      className={cn('h-4 w-4 rounded border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700', className)}
      {...props}
    />
  )
})
Checkbox.displayName = 'Checkbox'

export { Checkbox }