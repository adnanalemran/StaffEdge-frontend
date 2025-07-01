import ContentSection from '../components/content-section'
import { NotificationsForm } from './notifications-form'
import { usePrivateRoute } from '@/hooks/usePrivateRoute'

export default function SettingsNotifications() {
  usePrivateRoute();
  return (
    <ContentSection
      title='Notifications'
      desc='Configure how you receive notifications.'
    >
      <NotificationsForm />
    </ContentSection>
  )
}
