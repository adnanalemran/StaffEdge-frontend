import { Bookmark } from '../types'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, ExternalLink, Globe } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'
import { format } from 'date-fns'

interface BookmarkCardProps {
  bookmark: Bookmark
  onEdit: (bookmark: Bookmark) => void
  onDelete: (id: number) => void
}

export function BookmarkCard({ bookmark, onEdit, onDelete }: BookmarkCardProps) {
  const [imageError, setImageError] = useState(false)
  
  const handleClick = () => {
    window.open(bookmark.url, '_blank', 'noopener,noreferrer')
  }

  // Extract domain from URL for fallback display
  const getDomain = (url: string) => {
    try {
      const urlObj = new URL(url)
      return urlObj.hostname.replace('www.', '')
    } catch {
      return url
    }
  }

  // Generate a color based on the URL for consistent background
  const getColorFromUrl = (url: string) => {
    let hash = 0
    for (let i = 0; i < url.length; i++) {
      hash = url.charCodeAt(i) + ((hash << 5) - hash)
    }
    const hue = hash % 360
    return `hsl(${hue}, 65%, 85%)`
  }

  const domain = getDomain(bookmark.url)
  const bgColor = getColorFromUrl(bookmark.url)

  return (
    <Card className='group relative overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 hover:border-primary/20'>
      {/* Web Shot Preview Area */}
      <div 
        className='relative h-40 w-full overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background'
        style={{ backgroundColor: bookmark.icon ? undefined : bgColor }}
        onClick={handleClick}
      >
        {bookmark.icon && !imageError ? (
          <img
            src={bookmark.icon}
            alt={bookmark.title}
            className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-110'
            onError={() => setImageError(true)}
          />
        ) : (
          <div className='flex h-full w-full items-center justify-center'>
            <div className='flex flex-col items-center gap-2'>
              <div className='rounded-full bg-white/20 p-4 backdrop-blur-sm'>
                <Globe className='h-8 w-8 text-white/80' />
              </div>
              <span className='text-xs font-medium text-white/70'>{domain}</span>
            </div>
          </div>
        )}
        
        {/* Overlay with actions - appears on hover */}
        <div className='absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100'>
          <Button
            variant='secondary'
            size='sm'
            className='gap-2 shadow-lg'
            onClick={(e) => {
              e.stopPropagation()
              handleClick()
            }}
          >
            <ExternalLink className='h-4 w-4' />
            Visit
          </Button>
        </div>

        {/* Category Badge */}
        {bookmark.category && (
          <div className='absolute top-3 left-3'>
            <Badge variant='secondary' className='bg-background/90 backdrop-blur-sm text-xs font-medium'>
              {bookmark.category}
            </Badge>
          </div>
        )}

        {/* Action Buttons - Top Right */}
        <div className='absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200'>
          <Button
            variant='ghost'
            size='icon'
            className='h-8 w-8 bg-background/90 backdrop-blur-sm hover:bg-background'
            onClick={(e) => {
              e.stopPropagation()
              onEdit(bookmark)
            }}
          >
            <Pencil className='h-3.5 w-3.5' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            className='h-8 w-8 bg-background/90 backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground'
            onClick={(e) => {
              e.stopPropagation()
              onDelete(bookmark.id)
            }}
          >
            <Trash2 className='h-3.5 w-3.5' />
          </Button>
        </div>
      </div>

      {/* Card Content */}
      <CardHeader className='pb-3 pt-4'>
        <div className='space-y-2'>
          <CardTitle className='text-base font-semibold line-clamp-1 group-hover:text-primary transition-colors'>
            {bookmark.title}
          </CardTitle>
          {bookmark.description && (
            <CardDescription className='line-clamp-2 text-sm leading-relaxed'>
              {bookmark.description}
            </CardDescription>
          )}
          <div className='flex items-center justify-between pt-1'>
            <span className='text-xs text-muted-foreground truncate flex-1' title={bookmark.url}>
              {domain}
            </span>
            {bookmark.createdAt && (
              <span className='text-xs text-muted-foreground ml-2'>
                {format(new Date(bookmark.createdAt), 'MMM d')}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  )
}
