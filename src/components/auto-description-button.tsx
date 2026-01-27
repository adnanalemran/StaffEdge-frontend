import { useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { generateDescriptionForForm } from '@/lib/ai-assistant'
import { toast } from 'sonner'

interface AutoDescriptionButtonProps {
  formType: string
  formData: Record<string, any>
  onDescriptionGenerated: (description: string) => void
  className?: string
}

export function AutoDescriptionButton({
  formType,
  formData,
  onDescriptionGenerated,
  className,
}: AutoDescriptionButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      // Small delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 300))
      
      const description = generateDescriptionForForm(formType, formData)
      onDescriptionGenerated(description)
      toast.success('Description generated successfully!')
    } catch (error) {
      toast.error('Failed to generate description')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button
      type='button'
      variant='outline'
      size='sm'
      onClick={handleGenerate}
      disabled={isGenerating}
      className={className}
    >
      {isGenerating ? (
        <>
          <Loader2 className='mr-2 h-4 w-4 animate-spin' />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className='mr-2 h-4 w-4' />
          AI Generate
        </>
      )}
    </Button>
  )
}
