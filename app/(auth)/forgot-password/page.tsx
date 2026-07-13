'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { requestPasswordReset } from '@/lib/auth-mock'

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email'),
})

type ForgotValues = z.infer<typeof forgotSchema>

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (data: ForgotValues) => {
    requestPasswordReset(data.email)
    setSubmitted(true)
    toast.success('Reset link sent', {
      description: 'Check your inbox for instructions.',
    })
  }

  return (
    <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-sm">
      <h1
        tabIndex={-1}
        className="text-xl font-bold text-content-primary outline-none"
      >
        Reset password
      </h1>
      <p className="mt-1 text-sm text-content-secondary">
        Enter your email and we&apos;ll send you a reset link.
      </p>

      {submitted ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-content-secondary">
            If an account exists for that email, you&apos;ll receive instructions
            shortly.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <FormField id="email" label="Email" error={errors.email?.message}>
            <Input
              type="email"
              autoComplete="email"
              className="border-surface-border bg-surface-base"
              {...register('email')}
            />
          </FormField>

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Sending…' : 'Send reset link'}
          </Button>

          <p className="text-center text-sm text-content-muted">
            <Link href="/login" className="text-brand hover:underline">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </div>
  )
}
