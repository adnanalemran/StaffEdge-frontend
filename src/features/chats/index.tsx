import { useState, useMemo, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { NotificationBell } from '@/components/notification-bell'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatBdTime, formatBdDate } from '@/lib/bd-time'
import { toast } from 'sonner'
import http from '@/utils/BaseURL'
import { useAuthStore } from '@/stores/auth-store'

type ChatUser = {
  id: number
  name?: string
  email: string
}

type ChatMessage = {
  id: number
  senderId: number
  recipientId: number
  content: string
  sentAt: string
}

type MessagesPage = {
  total: number
  page: number
  pageSize: number
  items: ChatMessage[]
}

export function Chats() {
  const { user } = useAuthStore((state) => state.auth)
  const currentUserId = user?.id
  const queryClient = useQueryClient()

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [messageText, setMessageText] = useState('')
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null)
  const [editingText, setEditingText] = useState('')
  const [page] = useState(1)

  const { data: users = [], isLoading: loadingUsers } = useQuery<ChatUser[]>({
    queryKey: ['active-users'],
    queryFn: async () => {
      const res = await http.get('/Users/active')
      return res.data ?? []
    },
    enabled: !!currentUserId,
  })

  const chatPartners = useMemo(
    () => users.filter((u) => u.id !== currentUserId),
    [users, currentUserId]
  )

  const {
    data: pageData,
    isLoading: loadingMessages,
    isFetching,
  } = useQuery<MessagesPage | null>({
    queryKey: ['messages-thread', selectedUserId, page],
    queryFn: async () => {
      if (!selectedUserId) return null
      const res = await http.get(`/Messages/thread/${selectedUserId}`, {
        params: { page, pageSize: PAGE_SIZE },
      })

      const data = res.data

      // Backward compatibility: handle both array and paged responses
      if (Array.isArray(data)) {
        const items = data as ChatMessage[]
        return {
          total: items.length,
          page: 1,
          pageSize: items.length,
          items,
        } satisfies MessagesPage
      }

      return data as MessagesPage
    },
    enabled: !!selectedUserId,
    // Simple polling (every 2 seconds) for the newest page only
    refetchInterval: !!selectedUserId ? 2000 : false,
  })

  const sendMutation = useMutation({
    mutationFn: async (payload: { recipientId: number; content: string }) => {
      const res = await http.post('/Messages', payload)
      return res.data as ChatMessage
    },
    onSuccess: (_created, variables) => {
      // Just refetch the first page for this thread
      queryClient.invalidateQueries({
        queryKey: ['messages-thread', variables.recipientId, 1],
      })
      setMessageText('')
    },
  })

  const editMutation = useMutation({
    mutationFn: async (payload: { id: number; content: string }) => {
      const res = await http.put(`/Messages/${payload.id}`, {
        content: payload.content,
      })
      return res.data as ChatMessage
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ChatMessage[]>(
        ['messages-thread', selectedUserId],
        (old = []) => old.map((m) => (m.id === updated.id ? updated : m))
      )
      setEditingMessageId(null)
      setEditingText('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await http.delete(`/Messages/${id}`)
      return id
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<ChatMessage[]>(
        ['messages-thread', selectedUserId],
        (old = []) => old.filter((m) => m.id !== deletedId)
      )
    },
  })

  const handleSend = () => {
    if (!selectedUserId || !messageText.trim() || !currentUserId) return
    sendMutation.mutate({
      recipientId: selectedUserId,
      content: messageText.trim(),
    })
  }

  const selectedUser =
    chatPartners.find((u) => u.id === selectedUserId) ?? null
  const messages = pageData?.items ?? []

  // Notify on new incoming messages (sound + toast)
  const prevCountRef = useRef(0)
  const soundRef = useRef<HTMLAudioElement | null>(null)

  // Prepare sound once on mount
  useEffect(() => {
    try {
      // file is in public/images/sounds/...
      soundRef.current = new Audio('/images/sounds/mixkit-happy-bells-notification-937.wav')
    } catch {
      soundRef.current = null
    }
  }, [])

  // Reset counter when switching conversation
  useEffect(() => {
    prevCountRef.current = messages.length
  }, [selectedUserId])

  useEffect(() => {
    if (!selectedUserId || !currentUserId) return

    const prev = prevCountRef.current
    const current = messages.length

    if (current > prev) {
      const newMessages = messages.slice(prev)
      const incoming = newMessages.filter((m) => m.senderId !== currentUserId)
      const first = incoming[0]

      if (first) {
        const preview =
          first.content.length > 80
            ? `${first.content.slice(0, 77)}...`
            : first.content

        // Play a simple notification sound (requires user interaction permission)
        if (soundRef.current) {
          void soundRef.current.play().catch(() => {
            // Ignore autoplay errors
          })
        }

        toast('New message', {
          description: preview,
        })
      }
    }

    prevCountRef.current = current
  }, [messages, selectedUserId, currentUserId])

  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  // Always keep view scrolled to the latest message when the thread/page changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages.length, selectedUserId])

  // Focus input when opening a conversation
  useEffect(() => {
    if (selectedUserId && inputRef.current) {
      inputRef.current.focus()
    }
  }, [selectedUserId])

  // Group messages by date for nicer separators
  const groupedMessages = useMemo(() => {
    const groups: { label: string; items: ChatMessage[] }[] = []
    let lastLabel: string | null = null

    messages.forEach((m) => {
      const dateLabel = formatBdDate(m.sentAt)
      if (dateLabel !== lastLabel) {
        groups.push({ label: dateLabel, items: [m] })
        lastLabel = dateLabel
      } else {
        groups[groups.length - 1]?.items.push(m)
      }
    })

    return groups
  }, [messages])

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center gap-4'>
          <ThemeSwitch />
          <NotificationBell />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main fixed>
        <div className='flex h-full gap-4 rounded-xl border bg-muted/40 p-3 lg:p-4'>
          {/* Users list */}
          <div className='flex w-64 flex-col rounded-xl border bg-card/80 backdrop-blur'>
            <div className='border-b px-4 py-3'>
              <h2 className='text-sm font-semibold'>Messages</h2>
              <p className='text-[11px] text-muted-foreground'>Select a teammate to chat</p>
            </div>
            <div className='flex-1 overflow-auto'>
              {loadingUsers ? (
                <div className='p-4 text-sm text-muted-foreground'>
                  Loading users...
                </div>
              ) : chatPartners.length === 0 ? (
                <div className='p-4 text-sm text-muted-foreground'>
                  No other users available.
                </div>
              ) : (
                <ul className='space-y-1 py-1'>
                  {chatPartners.map((u) => {
                    const isActive = selectedUserId === u.id

                    return (
                      <li key={u.id}>
                        <button
                          type='button'
                          onClick={() => setSelectedUserId(u.id)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-accent ${
                            isActive ? 'bg-accent shadow-sm' : ''
                          }`}
                        >
                          <div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold uppercase'>
                            {(u.name || u.email).charAt(0).toUpperCase()}
                          </div>
                          <div className='flex flex-col items-start'>
                            <span className={isActive ? 'font-semibold' : 'font-medium'}>
                              {u.name || u.email}
                            </span>
                            <span className='text-[11px] text-muted-foreground'>
                              {u.email}
                            </span>
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Conversation */}
          <div className='flex min-w-0 flex-1 flex-col rounded-xl border bg-card/90 backdrop-blur'>
            <div className='flex items-center justify-between border-b px-4 py-3'>
              <div>
                <h2 className='text-sm font-semibold'>
                  {selectedUser
                    ? selectedUser.name || selectedUser.email
                    : 'No conversation selected'}
                </h2>
                <p className='text-[11px] text-muted-foreground'>
                  {selectedUser ? 'Online • Direct message' : 'Choose someone from the left to start chatting'}
                </p>
              </div>
            </div>

            {selectedUser ? (
              <>
                <div className='flex-1 space-y-4 overflow-auto p-4'>
                  {loadingMessages && messages.length === 0 ? (
                    <div className='text-sm text-muted-foreground'>
                      Loading messages...
                    </div>
                  ) : messages.length === 0 ? (
                    <div className='text-sm text-muted-foreground'>
                      No messages yet. Say hello!
                    </div>
                  ) : (
                    groupedMessages.map((group) => (
                      <div key={group.label} className='space-y-2'>
                        <div className='flex items-center justify-center'>
                          <span className='rounded-full bg-muted px-3 py-0.5 text-[11px] text-muted-foreground'>
                            {group.label}
                          </span>
                        </div>
                        {group.items.map((m) => {
                          const isOwn = m.senderId === currentUserId
                          return (
                            <div
                              key={m.id}
                              className={`flex ${
                                isOwn ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              <div
                                className={`max-w-xs rounded-2xl px-3 py-2 text-sm shadow-sm ${
                                  isOwn
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                }`}
                              >
                                {editingMessageId === m.id ? (
                                  <div className='space-y-1'>
                                    <Textarea
                                      value={editingText}
                                      onChange={(e) => setEditingText(e.target.value)}
                                      className='min-h-[40px] max-h-32 resize-none text-xs'
                                    />
                                    <div className='flex justify-end gap-1 text-[10px]'>
                                      <Button
                                        size='xs'
                                        variant='outline'
                                        onClick={() => {
                                          setEditingMessageId(null)
                                          setEditingText('')
                                        }}
                                      >
                                        Cancel
                                      </Button>
                                      <Button
                                        size='xs'
                                        onClick={() => {
                                          if (!editingText.trim()) return
                                          editMutation.mutate({
                                            id: m.id,
                                            content: editingText.trim(),
                                          })
                                        }}
                                        disabled={editMutation.isLoading}
                                      >
                                        Save
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div>{m.content}</div>
                                    <div className='mt-1 flex items-center justify-between text-[10px] opacity-70'>
                                      <span>{formatBdTime(m.sentAt)}</span>
                                      {isOwn && (
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button
                                              variant='ghost'
                                              size='icon'
                                              className='h-5 w-5 p-0 text-[10px] opacity-80 hover:opacity-100'
                                            >
                                              <MoreVertical className='h-3 w-3' />
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent
                                            align='end'
                                            className='min-w-[140px] text-xs'
                                          >
                                            <DropdownMenuItem
                                              onClick={() => {
                                                setEditingMessageId(m.id)
                                                setEditingText(m.content)
                                              }}
                                            >
                                              <Pencil className='mr-2 h-3 w-3' />
                                              Edit message
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                              className='text-destructive focus:text-destructive'
                                              onClick={() => deleteMutation.mutate(m.id)}
                                            >
                                              <Trash2 className='mr-2 h-3 w-3' />
                                              Delete
                                            </DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      )}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <Separator />
                <div className='flex items-end gap-2 p-3'>
                  <Textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder='Type your message...'
                    className='min-h-[40px] max-h-32 flex-1 resize-none'
                    ref={inputRef}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSend()
                      }
                    }}
                  />
                  <Button
                    onClick={handleSend}
                    disabled={
                      !messageText.trim() ||
                      sendMutation.isLoading ||
                      !selectedUserId
                    }
                  >
                    Send
                  </Button>
                </div>
              </>
            ) : (
              <div className='flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground'>
                Select a user from the left to start a conversation.
              </div>
            )}
          </div>
        </div>
      </Main>
    </>
  )
}

