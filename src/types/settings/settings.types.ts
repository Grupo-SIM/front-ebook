export interface UserProfile {
  id: string
  name: string
  email: string
  avatar?: string
  role: string
  joinDate: Date
  createdAt: Date
  updatedAt: Date
}

export interface SettingsProfileProps {
  profile: UserProfile
  onUpdateProfile: (name: string, email: string, avatarUrl?: string) => Promise<void>
  onChangePassword: (currentPassword: string, newPassword: string, confirmNewPassword: string) => Promise<void>
}

export interface ProfileImageUploadProps {
  currentAvatar?: string
  onImageChange: (file: File | null) => void
  isLoading: boolean
}
