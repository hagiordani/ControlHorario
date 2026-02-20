import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { Clock } from 'lucide-react'

export function Register() {
    const { user, loading } = useAuth()
    if (!loading && user) return <Navigate to="/" replace />

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50/50 to-purple-50/50">
            <div className="w-full max-w-md animate-fade-in-up">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/25">
                        <Clock className="w-7 h-7 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Crea tu cuenta</h2>
                    <p className="text-gray-500 text-sm mt-1">Empieza a controlar tu tiempo hoy</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-200/50 p-8 border border-white/60">
                    <RegisterForm />
                </div>
            </div>
        </div>
    )
}
