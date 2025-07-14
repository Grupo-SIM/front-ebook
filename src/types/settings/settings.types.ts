export interface UserProfile {
  id: string
  name: string
  email: string
  avatar: string
  joinDate: Date
}

export interface SettingsProfileProps {
  profile: UserProfile
  onUpdateProfile: (name: string, avatar: File | null) => Promise<void>
}

export interface ProfileImageUploadProps {
  currentAvatar: string
  onImageChange: (file: File | null) => void
  isLoading: boolean
}
