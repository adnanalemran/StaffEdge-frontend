import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  HelpCircle, 
  BookOpen, 
  MessageSquare, 
  Mail, 
  Phone, 
  Clock,
  Users,
  Calendar,
  FileText,
  Settings,
  Shield
} from 'lucide-react'

export function HelpCenter() {
  const faqs = [
    {
      question: 'How do I apply for leave?',
      answer: 'Navigate to Leave > Leave Manage and click "Apply for Leave". Fill in the required details including leave type, dates, and reason. Your request will be sent to your supervisor for approval.'
    },
    {
      question: 'How can I view my working hours?',
      answer: 'Go to the Dashboard page to see your daily working hours, monthly statistics, and working hours chart. You can also check the Work Sheet page for detailed attendance records.'
    },
    {
      question: 'How do I update my profile information?',
      answer: 'Click on your profile picture in the top right corner, then select "Profile" from the dropdown. Alternatively, go to Settings &gt; Profile to update your personal and employment information.'
    },
    {
      question: 'How do I change my password?',
      answer: 'Go to Settings &gt; Security. Enter your current password, then your new password and confirm it. Make sure your new password meets the security requirements (minimum 8 characters, uppercase, lowercase, and number).'
    },
    {
      question: 'How can I view upcoming holidays?',
      answer: 'Check the Dashboard page for holidays in the current month, or go to the Holiday page to see all holidays. Active holidays are highlighted and will be disabled on the calendar.'
    },
    {
      question: 'What should I do if I forget my password?',
      answer: 'If you forget your password, please contact your system administrator or IT support team. They can help you reset your password securely.'
    }
  ]

  const quickLinks = [
    {
      title: 'User Management',
      description: 'Learn how to manage users and their roles',
      icon: Users,
      href: '/users'
    },
    {
      title: 'Leave Management',
      description: 'Understand how to apply and manage leave requests',
      icon: Calendar,
      href: '/leave/leave-manage'
    },
    {
      title: 'Work Sheet',
      description: 'Track your attendance and working hours',
      icon: Clock,
      href: '/worksheet'
    },
    {
      title: 'Settings',
      description: 'Configure your account and preferences',
      icon: Settings,
      href: '/settings'
    }
  ]

  const supportOptions = [
    {
      title: 'Email Support',
      description: 'Send us an email and we\'ll get back to you within 24 hours',
      icon: Mail,
      contact: 'support@staffedge.com'
    },
    {
      title: 'Phone Support',
      description: 'Call us during business hours (9 AM - 5 PM)',
      icon: Phone,
      contact: '+1 (555) 123-4567'
    },
    {
      title: 'Live Chat',
      description: 'Chat with our support team in real-time',
      icon: MessageSquare,
      contact: 'Available 24/7'
    }
  ]

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <NotificationBell />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6 sm:gap-8'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>Help Center</h1>
            <p className='text-muted-foreground'>
              Find answers to common questions and get support
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className='text-xl font-semibold mb-4 flex items-center gap-2'>
            <BookOpen className='h-5 w-5' />
            Quick Links
          </h2>
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
            {quickLinks.map((link) => (
              <Card key={link.title} className='hover:shadow-md transition-shadow cursor-pointer'>
                <CardHeader>
                  <link.icon className='h-8 w-8 mb-2 text-primary' />
                  <CardTitle className='text-lg'>{link.title}</CardTitle>
                  <CardDescription>{link.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <HelpCircle className='h-5 w-5' />
              Getting Started
            </CardTitle>
            <CardDescription>
              New to StaffEdge? Here's what you need to know
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-3'>
              <div>
                <h3 className='font-semibold mb-2'>1. Complete Your Profile</h3>
                <p className='text-sm text-muted-foreground'>
                  Make sure your profile information is up to date. Go to Settings &gt; Profile to add or update your personal details, emergency contacts, and employment information.
                </p>
              </div>
              <div>
                <h3 className='font-semibold mb-2'>2. Set Up Security</h3>
                <p className='text-sm text-muted-foreground'>
                  Change your default password to a strong, unique password. Go to Settings &gt; Security to update your password and enable additional security features.
                </p>
              </div>
              <div>
                <h3 className='font-semibold mb-2'>3. Explore Features</h3>
                <p className='text-sm text-muted-foreground'>
                  Familiarize yourself with the Dashboard, Work Sheet, Leave Management, and other features. Use the sidebar navigation to access different sections of the application.
                </p>
              </div>
              <div>
                <h3 className='font-semibold mb-2'>4. Bookmark Important Pages</h3>
                <p className='text-sm text-muted-foreground'>
                  Use the Apps page to bookmark frequently accessed pages and external resources for quick access.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQs */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <FileText className='h-5 w-5' />
              Frequently Asked Questions
            </CardTitle>
            <CardDescription>
              Common questions and answers about using StaffEdge
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-6'>
              {faqs.map((faq, index) => (
                <div key={index} className='border-b last:border-b-0 pb-4 last:pb-0'>
                  <h3 className='font-semibold mb-2'>{faq.question}</h3>
                  <p className='text-sm text-muted-foreground'>{faq.answer}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Support Options */}
        <div>
          <h2 className='text-xl font-semibold mb-4 flex items-center gap-2'>
            <MessageSquare className='h-5 w-5' />
            Contact Support
          </h2>
          <div className='grid gap-4 md:grid-cols-3'>
            {supportOptions.map((option) => (
              <Card key={option.title}>
                <CardHeader>
                  <option.icon className='h-8 w-8 mb-2 text-primary' />
                  <CardTitle className='text-lg'>{option.title}</CardTitle>
                  <CardDescription>{option.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className='text-sm font-medium'>{option.contact}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Additional Resources */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Shield className='h-5 w-5' />
              Security & Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <p className='text-sm text-muted-foreground'>
              Your data security and privacy are important to us. StaffEdge uses industry-standard encryption and security practices to protect your information.
            </p>
            <ul className='text-sm text-muted-foreground space-y-2 list-disc list-inside'>
              <li>All data is encrypted in transit and at rest</li>
              <li>Regular security audits and updates</li>
              <li>Compliance with data protection regulations</li>
              <li>Access controls and authentication measures</li>
            </ul>
          </CardContent>
        </Card>

        {/* System Information */}
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
            <CardDescription>
              StaffEdge - Staff Management System
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-2 text-sm'>
              <div>
                <p className='font-medium mb-1'>Version</p>
                <p className='text-muted-foreground'>2.2.1</p>
              </div>
              <div>
                <p className='font-medium mb-1'>Last Updated</p>
                <p className='text-muted-foreground'>{new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}

