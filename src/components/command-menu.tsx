import React, { useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, ChevronRight, Laptop, Moon, Sun, User, Calendar, Megaphone } from 'lucide-react'
import { useSearch } from '@/context/search-provider'
import { useTheme } from '@/context/theme-provider'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { format } from 'date-fns'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { getSidebarDataByRole } from './layout/data/sidebar-data'
import { ScrollArea } from './ui/scroll-area'
import { useAuthStore } from '@/stores/auth-store'

export function CommandMenu() {
  const navigate = useNavigate()
  const { setTheme } = useTheme()
  const { open, setOpen } = useSearch()
  const { user } = useAuthStore((state) => state.auth)
  const userRole = user?.userRole

  // Fetch users for search
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      try {
        const res = await http.get('/Users')
        return res?.data || []
      } catch {
        return []
      }
    },
    enabled: open, // Only fetch when search is open
  })

  // Fetch holidays for search
  const { data: holidays = [] } = useQuery({
    queryKey: ['Holiday'],
    queryFn: async () => {
      try {
        const res = await http.get('/Holiday')
        return res?.data || []
      } catch {
        return []
      }
    },
    enabled: open, // Only fetch when search is open
  })

  // Fetch announcements for search
  const { data: announcements = [] } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      try {
        const res = await http.get('/Announcement')
        return res?.data || []
      } catch {
        return []
      }
    },
    enabled: open, // Only fetch when search is open
  })

  const sidebarData = useMemo(() => getSidebarDataByRole(userRole), [userRole])

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  return (
    <CommandDialog modal open={open} onOpenChange={setOpen}>
      <CommandInput placeholder='Type a command or search...' />
      <CommandList>
        <ScrollArea type='hover' className='h-72 pe-1'>
          <CommandEmpty>No results found.</CommandEmpty>
          {sidebarData.navGroups.map((group) => (
            <CommandGroup key={group.title} heading={group.title}>
              {group.items.map((navItem, i) => {
                if (navItem.url)
                  return (
                    <CommandItem
                      key={`${navItem.url}-${i}`}
                      value={navItem.title}
                      onSelect={() => {
                        runCommand(() => navigate({ to: navItem.url }))
                      }}
                    >
                      <div className='flex size-4 items-center justify-center'>
                        <ArrowRight className='text-muted-foreground/80 size-2' />
                      </div>
                      {navItem.title}
                    </CommandItem>
                  )

                return navItem.items?.map((subItem, i) => (
                  <CommandItem
                    key={`${navItem.title}-${subItem.url}-${i}`}
                    value={`${navItem.title}-${subItem.url}`}
                    onSelect={() => {
                      runCommand(() => navigate({ to: subItem.url }))
                    }}
                  >
                    <div className='flex size-4 items-center justify-center'>
                      <ArrowRight className='text-muted-foreground/80 size-2' />
                    </div>
                    {navItem.title} <ChevronRight /> {subItem.title}
                  </CommandItem>
                ))
              })}
            </CommandGroup>
          ))}
          {users.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading='Employees'>
                {users.map((userItem: any) => (
                  <CommandItem
                    key={`user-${userItem.id}`}
                    value={`${userItem.name || ''} ${userItem.email || ''} ${userItem.jobTitle || ''} ${userItem.department || ''}`}
                    onSelect={() => {
                      runCommand(() => navigate({ to: `/users/${userItem.id}` }))
                    }}
                  >
                    <div className='flex size-4 items-center justify-center'>
                      <User className='text-muted-foreground/80 size-3' />
                    </div>
                    <div className='flex flex-col'>
                      <span className='font-medium'>{userItem.name || 'Unknown'}</span>
                      {userItem.email && (
                        <span className='text-xs text-muted-foreground'>
                          {userItem.email}
                        </span>
                      )}
                      {(userItem.jobTitle || userItem.department) && (
                        <span className='text-xs text-muted-foreground'>
                          {[userItem.jobTitle, userItem.department]
                            .filter(Boolean)
                            .join(' • ')}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
          {holidays.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading='Holidays'>
                {holidays.map((holiday: any) => (
                  <CommandItem
                    key={`holiday-${holiday.id}`}
                    value={`${holiday.name || ''} ${holiday.description || ''} ${holiday.date || ''}`}
                    onSelect={() => {
                      runCommand(() => navigate({ to: '/holiday' }))
                    }}
                  >
                    <div className='flex size-4 items-center justify-center'>
                      <Calendar className='text-muted-foreground/80 size-3' />
                    </div>
                    <div className='flex flex-col'>
                      <span className='font-medium'>{holiday.name || 'Unnamed Holiday'}</span>
                      {holiday.date && (
                        <span className='text-xs text-muted-foreground'>
                          {format(new Date(holiday.date), 'MMM dd, yyyy')}
                        </span>
                      )}
                      {holiday.description && (
                        <span className='text-xs text-muted-foreground line-clamp-1'>
                          {holiday.description}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
          {announcements.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading='Announcements'>
                {announcements
                  .filter((announcement: any) => announcement.isActive)
                  .map((announcement: any) => (
                    <CommandItem
                      key={`announcement-${announcement.id}`}
                      value={`${announcement.title || ''} ${announcement.content || ''} ${announcement.authorName || ''}`}
                      onSelect={() => {
                        runCommand(() => navigate({ to: '/announcements' }))
                      }}
                    >
                      <div className='flex size-4 items-center justify-center'>
                        <Megaphone className='text-muted-foreground/80 size-3' />
                      </div>
                      <div className='flex flex-col'>
                        <span className='font-medium'>{announcement.title || 'Untitled'}</span>
                        {announcement.authorName && (
                          <span className='text-xs text-muted-foreground'>
                            By {announcement.authorName}
                          </span>
                        )}
                        {announcement.content && (
                          <span className='text-xs text-muted-foreground line-clamp-1'>
                            {announcement.content}
                          </span>
                        )}
                        {announcement.priority && (
                          <span className='text-xs text-muted-foreground capitalize'>
                            Priority: {announcement.priority}
                          </span>
                        )}
                      </div>
                    </CommandItem>
                  ))}
              </CommandGroup>
            </>
          )}
          <CommandSeparator />
          <CommandGroup heading='Theme'>
            <CommandItem onSelect={() => runCommand(() => setTheme('light'))}>
              <Sun /> <span>Light</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => setTheme('dark'))}>
              <Moon className='scale-90' />
              <span>Dark</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => setTheme('system'))}>
              <Laptop />
              <span>System</span>
            </CommandItem>
          </CommandGroup>
        </ScrollArea>
      </CommandList>
    </CommandDialog>
  )
}
