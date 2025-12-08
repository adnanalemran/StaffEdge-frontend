import { Bookmark } from '../types'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface BookmarkCardProps {
  bookmark: Bookmark
  onEdit: (bookmark: Bookmark) => void
  onDelete: (id: number) => void
}

export function BookmarkCard({ bookmark, onEdit, onDelete }: BookmarkCardProps) {
  const handleClick = () => {
    window.open(bookmark.url, '_blank', 'noopener,noreferrer')
  }

  return (
    <Card className='group relative hover:shadow-md transition-shadow'>
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-3 flex-1 min-w-0'>
            {bookmark.icon ? (
              <img
                src={bookmark.icon}
                alt={bookmark.title}
                className='h-10 w-10 rounded-lg object-cover flex-shrink-0'
                onError={(e) => {
                  // Fallback to default icon if image fails to load
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                }}
              />
            ) : (
              <div className='bg-muted flex h-10 w-10 items-center justify-center rounded-lg flex-shrink-0'>
                <ExternalLink className='h-5 w-5 text-muted-foreground' />
              </div>
            )}
            <div className='flex-1 min-w-0'>
              <CardTitle className='text-base line-clamp-1'>{bookmark.title}</CardTitle>
              {bookmark.category && (
                <Badge variant='secondary' className='mt-1 text-xs'>
                  {bookmark.category}
                </Badge>
              )}
            </div>
          </div>
          <div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
            <Button
              variant='ghost'
              size='sm'
              className='h-8 w-8 p-0'
              onClick={(e) => {
                e.stopPropagation()
                onEdit(bookmark)
              }}
            >
              <Pencil className='h-4 w-4' />
            </Button>
            <Button
              variant='ghost'
              size='sm'
              className='h-8 w-8 p-0 text-destructive hover:text-destructive'
              onClick={(e) => {
                e.stopPropagation()
                onDelete(bookmark.id)
              }}
            >
              <Trash2 className='h-4 w-4' />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {bookmark.description && (
          <CardDescription className='line-clamp-2 mb-3'>
            {bookmark.description}
          </CardDescription>
        )}
        <Button
          variant='outline'
          size='sm'
          className='w-full'
          onClick={handleClick}
        >
          <ExternalLink className='h-4 w-4 mr-2' />
          Visit Site
        </Button>
      </CardContent>
    </Card>
  )
}

