import ContentSection from '../components/content-section'
import PasswordForm from './password-form'

export default function SettingsPassword() {
  return (
    <ContentSection
      title='Change Password'
      desc='Update your account password.'
    >
      <PasswordForm />
    </ContentSection>
  )
} 