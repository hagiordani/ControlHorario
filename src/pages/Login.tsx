import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { LoginForm } from '@/components/auth/LoginForm'
import { Clock } from 'lucide-react'

export function Login() {
    const { user, loading } = useAuth()
    if (!loading && user) return <Navigate to="/" replace />

    return (
        <div className="min-h-screen flex">
            {/* Left side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0f0f23] via-[#1a1a3e] to-[#0f0f23] flex-col items-center justify-center p-12 relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute inset-0">
                    <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10 text-center space-y-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xl shadow-blue-500/30">
                        <Clock className="w-10 h-10 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-3">Control Horario</h1>
                        <p className="text-blue-200/70 text-lg leading-relaxed max-w-sm">
                            Gestiona tu jornada laboral de forma simple, inteligente y eficiente.
                        </p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-8">
                        {[
                            { label: 'Precisión', sub: 'al minuto' },
                            { label: 'Reportes', sub: 'automáticos' },
                            { label: 'Exporta', sub: 'en CSV' },
                        ].map(item => (
                            <div key={item.label} className="glass-dark rounded-xl p-4 text-center">
                                <p className="text-white font-semibold text-sm">{item.label}</p>
                                <p className="text-blue-300/60 text-xs mt-1">{item.sub}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gradient-to-br from-blue-50/50 to-purple-50/50">
                <div className="w-full max-w-md animate-fade-in-up">
                    <div className="text-center mb-8">
                        <div className="lg:hidden w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                            <Clock className="w-7 h-7 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Bienvenido de vuelta</h2>
                        <p className="text-gray-500 text-sm mt-1">Inicia sesión en tu cuenta</p>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-200/50 p-8 border border-white/60">
                        <LoginForm />
                    </div>
                </div>
            </div>
        </div>
    )
}
