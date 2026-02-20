import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Send, Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

const schema = z.object({
    email: z.string().email('Email inválido'),
})

type FormData = z.infer<typeof schema>

export function ForgotPasswordForm() {
    const { resetPassword } = useAuth()
    const [isLoading, setIsLoading] = useState(false)
    const [sent, setSent] = useState(false)
    const [sentEmail, setSentEmail] = useState('')

    const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
    })

    const onSubmit = async (data: FormData) => {
        setIsLoading(true)
        try {
            await resetPassword(data.email)
            setSentEmail(data.email)
            setSent(true)
        } catch (err: unknown) {
            toast.error('Error al enviar el email. Intenta nuevamente.')
        } finally {
            setIsLoading(false)
        }
    }

    if (sent) {
        return (
            <div className="text-center space-y-4 animate-fade-in-up">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-9 h-9 text-green-500" />
                </div>
                <div>
                    <h3 className="font-semibold text-gray-800 mb-1">Email enviado</h3>
                    <p className="text-sm text-gray-500">
                        Hemos enviado un enlace de recuperación a <br />
                        <span className="font-medium text-gray-700">{sentEmail}</span>
                    </p>
                </div>
                <Link to="/login"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors mt-2">
                    <ArrowLeft className="w-4 h-4" />
                    Volver al inicio de sesión
                </Link>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <p className="text-sm text-gray-500 text-center leading-relaxed">
                Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.
            </p>

            <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Email</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        {...register('email')}
                        type="email"
                        placeholder="tu@email.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 transition-all text-sm"
                    />
                </div>
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg shadow-blue-500/25"
            >
                {isLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    <>
                        <Send className="w-4 h-4" />
                        Enviar email de recuperación
                    </>
                )}
            </button>

            <Link to="/login"
                className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Volver al inicio de sesión
            </Link>
        </form>
    )
}
