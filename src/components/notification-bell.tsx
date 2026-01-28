import { useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck, Trash2, Loader2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import http from '@/utils/BaseURL'
import { formatBdTime, formatBdDate } from '@/lib/bd-time'
import { toast } from 'sonner'

type NotificationDto = {
  id: number
  title: string
  message?: string | null
  type: number
  typeName?: string | null
  relatedEntityType?: string | null
  relatedEntityId?: number | null
  isRead: boolean
  createdAt: string
}

type NotificationListResponse = {
  total: number
  page: number
  pageSize: number
  items: NotificationDto[]
}

export function NotificationBell() {
  const queryClient = useQueryClient()
  const soundRef = useRef<HTMLAudioElement | null>(null)

  // Prepare notification sound once
  useEffect(() => {
    try {
      soundRef.current = new Audio('/images/sounds/mixkit-happy-bells-notification-937.wav')
    } catch {
      soundRef.current = null
    }
  }, [])

  const { data: unreadCountData } = useQuery<{ count: number }>({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const res = await http.get('/Notification/unread-count')
      return res.data ?? { count: 0 }
    },
    refetchInterval: 30000,
  })

  const { data: notificationsData } = useQuery<NotificationListResponse>({
    queryKey: ['notifications', 'list'],
    queryFn: async () => {
      const res = await http.get('/Notification', {
        params: { page: 1, pageSize: 10 },
      })
      return res.data
    },
    refetchInterval: 30000,
  })

  const markAsRead = useMutation({
    mutationFn: async (id: number) => {
      await http.put(`/Notification/${id}/read`)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      await http.put('/Notification/read-all')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const deleteNotification = useMutation({
    mutationFn: async (id: number) => {
      await http.delete(`/Notification/${id}`)
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const unreadCount = unreadCountData?.count ?? 0
  const notifications = notificationsData?.items ?? []

  // When unread count increases (e.g. 2 -> 3), show toast + sound.
  // Use a window-scoped value so it persists across page changes.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const w = window as any

    if (typeof w.__staffedgePrevUnread === 'undefined') {
      // Initialize without firing on first load
      w.__staffedgePrevUnread = unreadCount
      return
    }

    const prev = Number(w.__staffedgePrevUnread) || 0

    if (unreadCount > prev) {
      if (soundRef.current) {
        void soundRef.current.play().catch(() => {
          // ignore autoplay errors (autoplay restrictions, etc.)
        })
      }

      toast('You have a new notification', {
        description: 'Open the bell to view details.',
      })
    }

    w.__staffedgePrevUnread = unreadCount
  }, [unreadCount])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='relative h-9 w-9 rounded-full'
        >
          <Bell className='h-5 w-5' />
          {unreadCount > 0 && (
            <span className='absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground'>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-80'>
        <DropdownMenuLabel className='flex items-center justify-between'>
          <span>Notifications</span>
          {unreadCount > 0 && (
            <button
              type='button'
              className='flex items-center gap-1 text-[11px] text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60'
              onClick={() => markAllAsRead.mutate()}
              disabled={markAllAsRead.isPending}
            >
              {markAllAsRead.isPending ? (
                <>
                  <Loader2 className='h-3 w-3 animate-spin' />
                  <span>Marking...</span>
                </>
              ) : (
                <>
                  <CheckCheck className='h-3 w-3' />
                  <span>Mark all as read</span>
                </>
              )}
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className='px-3 py-6 text-center text-xs text-muted-foreground'>
            No notifications yet.
          </div>
        ) : (
          <ScrollArea className='max-h-80'>
            <div className='flex flex-col gap-1 px-1 py-1'>
              {notifications.map((n) => {
                const isUnread = !n.isRead
                return (
                  <div
                    key={n.id}
                    className={`flex items-start gap-2 rounded-md px-2 py-2 text-xs hover:bg-accent ${
                      isUnread ? 'bg-accent/40' : ''
                    }`}
                  >
                    <div className='mt-1 h-2 w-2 shrink-0 rounded-full bg-primary' />
                    <div className='flex-1 space-y-0.5'>
                      <div className='flex items-center justify-between gap-2'>
                        <p
                          className={`truncate text-[11px] font-medium ${
                            isUnread ? 'font-semibold' : ''
                          }`}
                        >
                          {n.title}
                        </p>
                        <span className='whitespace-nowrap text-[10px] text-muted-foreground'>
                          {formatBdDate(n.createdAt)} {formatBdTime(n.createdAt)}
                        </span>
                      </div>
                      {n.message && (
                        <p className='line-clamp-2 text-[11px] text-muted-foreground'>
                          {n.message}
                        </p>
                      )}
                      <div className='flex gap-2 pt-1'>
                        {isUnread && (
                          <button
                            type='button'
                            className='flex items-center gap-1 text-[10px] text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60'
                            onClick={() => markAsRead.mutate(n.id)}
                            disabled={markAsRead.isPending && markAsRead.variables === n.id}
                          >
                            {markAsRead.isPending && markAsRead.variables === n.id ? (
                              <>
                                <Loader2 className='h-3 w-3 animate-spin' />
                                <span>Marking...</span>
                              </>
                            ) : (
                              <span>Mark as read</span>
                            )}
                          </button>
                        )}
                        <button
                          type='button'
                          className='flex items-center gap-1 text-[10px] text-muted-foreground hover:text-destructive disabled:cursor-not-allowed disabled:opacity-60'
                          onClick={() => deleteNotification.mutate(n.id)}
                          disabled={deleteNotification.isPending && deleteNotification.variables === n.id}
                        >
                          {deleteNotification.isPending && deleteNotification.variables === n.id ? (
                            <>
                              <Loader2 className='h-3 w-3 animate-spin' />
                              <span>Deleting...</span>
                            </>
                          ) : (
                            <>
                              <Trash2 className='h-3 w-3' />
                              <span>Delete</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

