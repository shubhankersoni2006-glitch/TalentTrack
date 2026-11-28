import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, LoaderCircle, Trash2, User } from 'lucide-react'
import axios from 'axios'
import { apiOrigin } from '../../api/client'
import { getMyProfile, removeProfilePicture, uploadProfilePicture } from '../../api/profile'
import { useAuth } from '../../context/AuthContext'

const maxFileSize = 2 * 1024 * 1024
const allowedTypes = ['image/jpeg', 'image/png']

export function ProfilePictureControl() {
  const { fullName, profilePicturePath, updateProfilePicture } = useAuth()
  const navigate = useNavigate()
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getMyProfile()
        updateProfilePicture(profile.profilePicturePath ?? null)
      } catch {
        // The authenticated session can still use its stored picture if the refresh fails.
      }
    }

    loadProfile()
  }, [updateProfilePicture])

  useEffect(() => {
    if (!notification) return
    const timeout = window.setTimeout(() => setNotification(null), 3500)
    return () => window.clearTimeout(timeout)
  }, [notification])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const pictureUrl = previewUrl ??
    (profilePicturePath
      ? profilePicturePath.startsWith('data:') || profilePicturePath.startsWith('http')
        ? profilePicturePath
        : `${apiOrigin}${profilePicturePath}`
      : null)

  const handleOpenProfile = () => navigate('/profile')
  const showError = (message: string) => setNotification({ type: 'error', message })

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!allowedTypes.includes(file.type)) {
      showError('Only JPG, JPEG, and PNG images are allowed.')
      return
    }
    if (file.size > maxFileSize) {
      showError('Profile pictures must be 2 MB or smaller.')
      return
    }

    const nextPreviewUrl = URL.createObjectURL(file)
    setPreviewUrl(nextPreviewUrl)
    setIsLoading(true)
    try {
      const profile = await uploadProfilePicture(file)
      updateProfilePicture(profile.profilePicturePath ?? null)
      URL.revokeObjectURL(nextPreviewUrl)
      setPreviewUrl(null)
      setNotification({ type: 'success', message: 'Profile picture updated.' })
    } catch (error) {
      URL.revokeObjectURL(nextPreviewUrl)
      setPreviewUrl(null)
      showError(axios.isAxiosError(error) ? error.response?.data?.message ?? 'Unable to upload the image.' : 'Unable to upload the image.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemove = async () => {
    setIsLoading(true)
    try {
      await removeProfilePicture()
      updateProfilePicture(null)
      setNotification({ type: 'success', message: 'Profile picture removed.' })
    } catch (error) {
      showError(axios.isAxiosError(error) ? error.response?.data?.message ?? 'Unable to remove the image.' : 'Unable to remove the image.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex items-center gap-2">
      {notification && (
        <div
          role="status"
          className={`fixed right-6 top-20 z-50 rounded-lg border px-4 py-3 text-sm shadow-xl ${notification.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : 'border-red-500/30 bg-red-500/15 text-red-300'}`}
        >
          {notification.message}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleOpenProfile}
        className="h-9 w-9 overflow-hidden rounded-full bg-slate-700 ring-1 ring-slate-600 transition hover:ring-emerald-400"
        aria-label="Open profile details"
        title="View profile"
      >
        {pictureUrl ? (
          <img src={pictureUrl} alt={`${fullName ?? 'User'} profile`} className="h-full w-full object-cover" />
        ) : (
          <User className="h-full w-full p-2 text-slate-300" />
        )}
      </button>
      <div className="hidden text-sm sm:block">
        <button
          type="button"
          onClick={handleOpenProfile}
          className="font-medium text-white hover:text-emerald-300 transition-colors"
          aria-label="Open my profile"
        >
          {fullName}
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isLoading}
          className="text-xs text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : pictureUrl ? 'Change picture' : 'Upload picture'}
        </button>
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isLoading}
        aria-label="Upload or change profile picture"
        className="rounded-full p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
      >
        {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
      </button>
      {pictureUrl && (
        <button
          type="button"
          onClick={handleRemove}
          disabled={isLoading}
          aria-label="Remove profile picture"
          className="text-slate-400 hover:text-red-400 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
