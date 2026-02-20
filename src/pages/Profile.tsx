import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/contexts/AuthContext'
import { getInitials } from '@/lib/utils'
import { User, Lock, Trash2, LogOut, Save, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

const profileSchema = z.object({
    fullName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
})

const passwordSchema = z.object({
    newPassword: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export function Profile() {
    const { user, profile, signOut, updateProfile, updatePassword } = useAuth()
    const navigate = useNavigate()
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [showNewPw, setShowNewPw] = useState(false)
    const [showConfirmPw, setShowConfirmPw] = useState(false)
    const [savingProfile, setSavingProfile] = useState(false)
    const [savingPassword, setSavingPassword] = useState(false)

    const name = profile?.full_name ?? user?.email?.split('@')[0] ?? 'Usuario'

    const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profErrors } } =
        useForm<ProfileFormData>({
            resolver: zodResolver(profileSchema),
            defaultValues: { fullName: profile?.full_name ?? '' },
        })

    const { register: regPw, handleSubmit: handlePw, reset: resetPw, formState: { errors: pwErrors } } =
        useForm<PasswordFormData>({ resolver: zodResolver(passwordSchema) })

    const onSaveProfile = async (data: ProfileFormData) => {
        setSavingProfile(true)
        try {
            await updateProfile({ full_name: data.fullName })
            toast.success('Perfil actualizado')
        } catch {
            toast.error('Error al actualizar el perfil')
        } finally {
            setSavingProfile(false)
        }
    }

    const onSavePassword = async (data: PasswordFormData) => {
        setSavingPassword(true)
        try {
            await updatePassword(data.newPassword)
            toast.success('Contraseña actualizada')
            resetPw()
        } catch {
            toast.error('Error al cambiar la contraseña')
        } finally {
            setSavingPassword(false)
        }
    }

    const handleSignOut = async () => {
        await signOut()
        navigate('/login')
    }

    return (
        <div className="space-y-6 animate-fade-in-up max-w-2xl">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Perfil</h1>
                <p className="text-gray-400 text-sm">Gestiona tu información personal</p>
            </div>

            {/* Avatar & info */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-500/25">
                        {getInitials(name)}
                    </div>
                    <div>
                        <p className="font-bold text-gray-800 text-lg">{name}</p>
                        <p className="text-gray-400 text-sm">{user?.email}</p>
                        <p className="text-gray-300 text-xs mt-1">
                            Miembro desde {user?.created_at ? new Date(user.created_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }) : '—'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Edit profile */}
            <form onSubmit={handleProfile(onSaveProfile)} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-blue-500" />
                    <h2 className="font-semibold text-gray-700">Información personal</h2>
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Nombre completo</label>
                    <input
                        {...regProfile('fullName')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-sm"
                    />
                    {profErrors.fullName && <p className="text-xs text-red-500">{profErrors.fullName.message}</p>}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Email</label>
                    <input
                        value={user?.email ?? ''}
                        disabled
                        className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-sm text-gray-400 cursor-not-allowed"
                    />
                </div>
                <button
                    type="submit"
                    disabled={savingProfile}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold text-sm hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-70"
                >
                    {savingProfile ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : <Save className="w-4 h-4" />}
                    Guardar cambios
                </button>
            </form>

            {/* Change password */}
            <form onSubmit={handlePw(onSavePassword)} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 mb-2">
                    <Lock className="w-4 h-4 text-purple-500" />
                    <h2 className="font-semibold text-gray-700">Cambiar contraseña</h2>
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Nueva contraseña</label>
                    <div className="relative">
                        <input
                            {...regPw('newPassword')}
                            type={showNewPw ? 'text' : 'password'}
                            placeholder="Mínimo 8 caracteres"
                            className="w-full px-4 pr-12 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm"
                        />
                        <button type="button" onClick={() => setShowNewPw(!showNewPw)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {pwErrors.newPassword && <p className="text-xs text-red-500">{pwErrors.newPassword.message}</p>}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-600">Confirmar contraseña</label>
                    <div className="relative">
                        <input
                            {...regPw('confirmPassword')}
                            type={showConfirmPw ? 'text' : 'password'}
                            placeholder="Repite la contraseña"
                            className="w-full px-4 pr-12 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm"
                        />
                        <button type="button" onClick={() => setShowConfirmPw(!showConfirmPw)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {pwErrors.confirmPassword && <p className="text-xs text-red-500">{pwErrors.confirmPassword.message}</p>}
                </div>
                <button
                    type="submit"
                    disabled={savingPassword}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-xl font-semibold text-sm hover:from-purple-600 hover:to-violet-700 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-70"
                >
                    {savingPassword ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : <Lock className="w-4 h-4" />}
                    Actualizar contraseña
                </button>
            </form>

            {/* Danger zone */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                <h2 className="font-semibold text-gray-700">Sesión y cuenta</h2>
                <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                </button>

                <div className="border-t border-gray-50 pt-4">
                    <p className="text-sm font-medium text-red-600 mb-3">Zona de peligro</p>
                    {!showDeleteConfirm ? (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 rounded-xl font-semibold text-sm hover:bg-red-100 transition-colors border border-red-100"
                        >
                            <Trash2 className="w-4 h-4" />
                            Eliminar cuenta
                        </button>
                    ) : (
                        <div className="bg-red-50 rounded-xl p-4 border border-red-100 space-y-3">
                            <div className="flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-700 font-medium">
                                    ¿Estás seguro? Esta acción eliminará permanentemente tu cuenta y todos tus datos.
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setShowDeleteConfirm(false)}
                                    className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors">
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => toast.error('Para eliminar tu cuenta, contáctanos en soporte@controlhorario.app')}
                                    className="flex-1 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors">
                                    Eliminar permanentemente
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
