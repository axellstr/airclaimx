'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { DEMO_CLIENT, DEMO_OPERATOR, useCurrentUser } from '@/lib/auth-mock'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type LoginValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signIn } = useCurrentUser()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    const demo = searchParams.get('demo')
    if (demo === 'client') {
      setValue('email', DEMO_CLIENT.email)
      setValue('password', DEMO_CLIENT.password)
    } else if (demo === 'ops') {
      setValue('email', DEMO_OPERATOR.email)
      setValue('password', DEMO_OPERATOR.password)
    }
  }, [searchParams, setValue])

  const onSubmit = async (data: LoginValues) => {
    setSubmitError(null)
    try {
      const user = signIn(data.email, data.password)
      toast.success('Signed in', {
        description: `Welcome back, ${user.fullName ?? user.email}`,
      })
      const redirect = searchParams.get('redirect')
      if (redirect && redirect.startsWith('/')) {
        router.push(redirect)
        return
      }
      router.push(
        user.role === 'operator' || user.role === 'admin'
          ? '/ops/missions'
          : '/dashboard',
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign in failed'
      setSubmitError(message)
      toast.error('Sign in failed', { description: message })
    }
  }

  return (
    <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-sm">
      <h1
        tabIndex={-1}
        className="text-xl font-bold text-content-primary outline-none"
      >
        Sign in
      </h1>
      <p className="mt-1 text-sm text-content-secondary">
        Access your inspection dashboard or operator console.
      </p>

      {submitError && <ErrorMessage message={submitError} className="mt-4" />}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            className="border-surface-border bg-surface-base"
            {...register('email')}
          />
        </FormField>

        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
          labelExtra={
            <Link
              href="/forgot-password"
              className="text-xs text-brand hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            autoComplete="current-password"
            className="border-surface-border bg-surface-base"
            {...register('password')}
          />
        </FormField>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-muted">
        No account?{' '}
        <Link href="/signup" className="text-brand hover:underline">
          Sign up
        </Link>
      </p>

      <div className="mt-4 flex flex-col gap-2 border-t border-surface-border pt-4">
        <p className="text-center text-xs text-content-muted">Demo accounts</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link href="/login?demo=client">Client demo</Link>
          </Button>
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link href="/login?demo=ops">Ops demo</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
