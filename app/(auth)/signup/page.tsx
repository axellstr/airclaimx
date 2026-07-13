'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCurrentUser } from '@/lib/auth-mock'
import type { UserRole } from '@/types/user'

const signupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-zA-Z]/, 'Password must include a letter')
    .regex(/\d/, 'Password must include a number'),
  role: z.enum(['client', 'operator']),
})

type SignupValues = z.infer<typeof signupSchema>

export default function SignupPage() {
  const router = useRouter()
  const { signUp } = useCurrentUser()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: '', email: '', password: '', role: 'client' },
  })

  const role = watch('role')

  const onSubmit = async (data: SignupValues) => {
    setSubmitError(null)
    try {
      const user = signUp(
        data.email,
        data.password,
        data.fullName,
        data.role as UserRole,
      )
      toast.success('Account created', {
        description: `Welcome, ${user.fullName ?? user.email}`,
      })
      router.push(
        user.role === 'operator' || user.role === 'admin'
          ? '/ops/missions'
          : '/dashboard',
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign up failed'
      setSubmitError(message)
      toast.error('Sign up failed', { description: message })
    }
  }

  return (
    <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-sm">
      <h1
        tabIndex={-1}
        className="text-xl font-bold text-content-primary outline-none"
      >
        Create account
      </h1>
      <p className="mt-1 text-sm text-content-secondary">
        Register as a client or operator to get started.
      </p>

      {submitError && <ErrorMessage message={submitError} className="mt-4" />}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
          <Input
            autoComplete="name"
            className="border-surface-border bg-surface-base"
            {...register('fullName')}
          />
        </FormField>

        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            className="border-surface-border bg-surface-base"
            {...register('email')}
          />
        </FormField>

        <FormField id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            autoComplete="new-password"
            className="border-surface-border bg-surface-base"
            {...register('password')}
          />
        </FormField>

        <FormField id="role" label="Role">
          <Select
            value={role}
            onValueChange={(value) =>
              setValue('role', value as SignupValues['role'])
            }
          >
            <SelectTrigger id="role" className="border-surface-border bg-surface-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-surface-border bg-surface-card">
              <SelectItem value="client">Client (insurer)</SelectItem>
              <SelectItem value="operator">Operator</SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-muted">
        Already have an account?{' '}
        <Link href="/login" className="text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
