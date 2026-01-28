import { type ChangeEvent, useState, useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { SlidersHorizontal, ArrowUpAZ, ArrowDownAZ, BookmarkPlus, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { Bookmark, BookmarkSortOption } from './types'
import { BookmarkCard } from './components/bookmark-card'
import { BookmarkDialog } from './components/bookmark-dialog'
import { DeleteDialog } from './components/delete-dialog'

const route = getRouteApi('/_authenticated/apps/')

type AppsSearchParams = ReturnType<typeof route.useSearch>
type SearchOverrides = Partial<{
  filter?: string
  category?: string
  sort?: BookmarkSortOption
}>

export function Apps() {
  const {
    filter = '',
    category = 'all',
    sort: initSort = 'asc',
  } = route.useSearch()
  const navigate = route.useNavigate()

  const [sort, setSort] = useState<BookmarkSortOption>(initSort as BookmarkSortOption || 'asc')
  const [selectedCategory, setSelectedCategory] = useState(category)
  const [searchTerm, setSearchTerm] = useState(filter)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedBookmark, setSelectedBookmark] = useState<Bookmark | null>(null)
  const [deleteBookmarkId, setDeleteBookmarkId] = useState<number | null>(null)
  const [deleteBookmarkTitle, setDeleteBookmarkTitle] = useState<string>('')

  // Get current user ID
  const { user } = useAuthStore((state) => state.auth)
  const userId = user?.id

  // Fetch bookmarks
  const { data: bookmarks = [], isLoading } = useQuery({
    queryKey: ['Bookmark', userId],
    queryFn: async () => {
      if (!userId) return []
      try {
        const res = await http.get(`/Bookmark/user/${userId}`)
        return res?.data || []
      } catch (error: any) {
        if (error.response?.status === 404) {
          return []
        }
        throw error
      }
    },
    enabled: !!userId,
  })

  const buildSearchParams = (
    prev: AppsSearchParams,
    overrides: SearchOverrides = {}
  ): AppsSearchParams => {
    const nextFilter = overrides.filter ?? prev.filter ?? ''
    const nextCategory = overrides.category ?? prev.category ?? 'all'
    const nextSort = overrides.sort ?? prev.sort ?? 'asc'

    return {
      filter: nextFilter ? nextFilter : undefined,
      category: nextCategory === 'all' ? undefined : nextCategory,
      sort: nextSort === 'asc' ? undefined : nextSort,
    }
  }

  const updateSearch = (overrides: SearchOverrides) => {
    const navigateWithSearch = navigate as unknown as (opts: {
      search: (prev: AppsSearchParams) => AppsSearchParams
    }) => void

    navigateWithSearch({
      search: (prev) => buildSearchParams(prev, overrides),
    })
  }

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>()
    bookmarks.forEach((bookmark: Bookmark) => {
      if (bookmark.category) {
        cats.add(bookmark.category)
      }
    })
    return Array.from(cats).sort()
  }, [bookmarks])

  // Filter and sort bookmarks
  const filteredBookmarks = useMemo(() => {
    let filtered = [...bookmarks] as Bookmark[]

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (bookmark) =>
          bookmark.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bookmark.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bookmark.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(
        (bookmark) => bookmark.category === selectedCategory
      )
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sort) {
        case 'asc':
          return a.title.localeCompare(b.title)
        case 'desc':
          return b.title.localeCompare(a.title)
        case 'recent':
          const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime()
          const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime()
          return dateB - dateA
        case 'oldest':
          const dateAOld = new Date(a.createdAt || 0).getTime()
          const dateBOld = new Date(b.createdAt || 0).getTime()
          return dateAOld - dateBOld
        default:
          return 0
      }
    })

    return filtered
  }, [bookmarks, searchTerm, selectedCategory, sort])

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    updateSearch({ filter: value })
  }

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value)
    updateSearch({ category: value })
  }

  const handleSortChange = (value: BookmarkSortOption) => {
    setSort(value)
    updateSearch({ sort: value })
  }

  const handleAdd = () => {
    setSelectedBookmark(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (bookmark: Bookmark) => {
    setSelectedBookmark(bookmark)
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    const bookmark = bookmarks.find((b: Bookmark) => b.id === id)
    setDeleteBookmarkId(id)
    setDeleteBookmarkTitle(bookmark?.title || '')
    setIsDeleteDialogOpen(true)
  }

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
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Bookmarks</h1>
            <p className='text-muted-foreground'>
              Manage your favorite websites and links
            </p>
          </div>
          <Button className='space-x-1' onClick={handleAdd}>
            <BookmarkPlus size={18} />
            <span>Add Bookmark</span>
          </Button>
        </div>

        <div className='my-4 flex items-end justify-between sm:my-0 sm:items-center'>
          <div className='flex flex-col gap-4 sm:my-4 sm:flex-row'>
            <Input
              placeholder='Search bookmarks...'
              className='h-9 w-40 lg:w-[250px]'
              value={searchTerm}
              onChange={handleSearch}
            />
            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger className='w-36'>
                <SelectValue>
                  {selectedCategory === 'all' ? 'All Categories' : selectedCategory}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Select value={sort} onValueChange={handleSortChange}>
            <SelectTrigger className='w-40'>
              <SelectValue>
                <SlidersHorizontal size={18} className='inline mr-2' />
                Sort
              </SelectValue>
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectItem value='asc'>
                <div className='flex items-center gap-2'>
                  <ArrowUpAZ size={16} />
                  <span>A-Z</span>
                </div>
              </SelectItem>
              <SelectItem value='desc'>
                <div className='flex items-center gap-2'>
                  <ArrowDownAZ size={16} />
                  <span>Z-A</span>
                </div>
              </SelectItem>
              <SelectItem value='recent'>
                <div className='flex items-center gap-2'>
                  <Calendar size={16} />
                  <span>Recent</span>
                </div>
              </SelectItem>
              <SelectItem value='oldest'>
                <div className='flex items-center gap-2'>
                  <Calendar size={16} />
                  <span>Oldest</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator className='shadow-sm' />

        {isLoading ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border py-16'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>Loading bookmarks...</p>
            </div>
          </div>
        ) : filteredBookmarks.length === 0 ? (
          <div className='flex flex-1 items-center justify-center rounded-lg border border-dashed py-16'>
            <div className='flex flex-col items-center gap-2 text-center'>
              <BookmarkPlus className='h-12 w-12 text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>
                {searchTerm || selectedCategory !== 'all'
                  ? 'No bookmarks found matching your filters.'
                  : 'No bookmarks yet. Add your first bookmark!'}
              </p>
              {!searchTerm && selectedCategory === 'all' && (
                <Button onClick={handleAdd} className='mt-2'>
                  <BookmarkPlus size={18} className='mr-2' />
                  Add Bookmark
                </Button>
              )}
            </div>
          </div>
        ) : (
          <ul className='faded-bottom no-scrollbar grid gap-6 overflow-auto pt-4 pb-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'>
            {filteredBookmarks.map((bookmark) => (
              <li key={bookmark.id} className='h-full'>
                <BookmarkCard
                  bookmark={bookmark}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </li>
            ))}
          </ul>
        )}

        <BookmarkDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          bookmark={selectedBookmark}
        />

        <DeleteDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          bookmarkId={deleteBookmarkId}
          bookmarkTitle={deleteBookmarkTitle}
        />
      </Main>
    </>
  )
}
