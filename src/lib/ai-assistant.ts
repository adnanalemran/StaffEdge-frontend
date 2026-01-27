/**
 * Local AI Assistant - No third-party dependencies
 * Uses pattern matching, templates, and context-aware generation
 */

interface AIContext {
  userRole?: number
  userName?: string
  currentPage?: string
  formData?: Record<string, any>
  userId?: number
}

interface CommandPattern {
  pattern: RegExp
  handler: (context: AIContext, matches: RegExpMatchArray) => string | Promise<string>
  description: string
}

class LocalAIAssistant {
  private commandPatterns: CommandPattern[] = []

  constructor() {
    this.initializePatterns()
  }

  private initializePatterns() {
    // Navigation commands
    this.commandPatterns.push({
      pattern: /^(go to|navigate to|open|show)\s+(.+)/i,
      handler: (_context, matches) => {
        const target = matches[2].toLowerCase()
        const routes: Record<string, string> = {
          dashboard: '/',
          users: '/users',
          employees: '/users',
          tasks: '/tasks',
          leaves: '/leave-manage',
          'leave management': '/leave-manage',
          holidays: '/holiday',
          departments: '/departments',
          announcements: '/announcements',
          reports: '/reports',
          worksheet: '/worksheet',
          'work sheet': '/worksheet',
          settings: '/settings',
          profile: '/settings/profile',
        }
        return routes[target] || `/search?q=${encodeURIComponent(target)}`
      },
      description: 'Navigate to a page',
    })

    // Help commands
    this.commandPatterns.push({
      pattern: /^(help|what can you do|commands|assist)/i,
      handler: () => {
        return `I can help you with:
• Navigation: "go to dashboard", "open users"
• Information: "how many employees", "show pending leaves"
• Actions: "create user", "add task"
• Descriptions: I can auto-generate descriptions for forms
• Calculations: "calculate leave balance", "work hours summary"

Try asking me anything!`
      },
      description: 'Show help information',
    })

    // Statistics queries
    this.commandPatterns.push({
      pattern: /^(how many|count|total|show)\s+(employees|users|leaves|tasks|holidays)/i,
      handler: (_context, matches) => {
        const entity = matches[2].toLowerCase()
        return `To see ${entity} statistics, please check the dashboard or navigate to the ${entity} page.`
      },
      description: 'Query statistics',
    })

    // Description generation
    this.commandPatterns.push({
      pattern: /^(generate|create|write|suggest)\s+(description|desc)\s+(for|about)?\s*(.+)/i,
      handler: (context, matches) => {
        const subject = matches[4] || ''
        return this.generateDescription(subject, context)
      },
      description: 'Generate descriptions',
    })
  }

  /**
   * Process a chat message and return a response
   */
  async processMessage(message: string, context: AIContext = {}): Promise<string> {
    const trimmedMessage = message.trim()
    if (!trimmedMessage) {
      return "I'm here to help! What would you like to know?"
    }

    const lowerMessage = trimmedMessage.toLowerCase()

    // Simple greetings - handle locally
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return `Hello${context.userName ? `, ${context.userName}` : ''}! How can I assist you today?`
    }

    if (lowerMessage.includes('thank')) {
      return "You're welcome! Is there anything else I can help with?"
    }

    if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
      return 'Goodbye! Have a great day!'
    }


    // Check for navigation command patterns (only if not a database query)
    for (const command of this.commandPatterns) {
      const match = trimmedMessage.match(command.pattern)
      if (match) {
        const result = await command.handler(context, match)
        return result
      }
    }

    // Context-aware responses
    if (context.currentPage) {
      return `I see you're on the ${context.currentPage} page. How can I help you here?`
    }

    // Default fallback
    return `I understand you're asking about "${trimmedMessage}". I can help you with:
• Attendance: "Did [name] come to office today?"
• Leaves: "Is [name] on leave?"
• Employee info: "Who is [name]?"
• Statistics: "How many employees?"
• Navigation: "Go to dashboard"

Try asking a specific question!`
  }


  /**
   * Generate a description based on context and subject
   */
  generateDescription(subject: string, context: AIContext): string {
    const lowerSubject = subject.toLowerCase()
    const formData = context.formData || {}

    // Leave-related descriptions
    if (lowerSubject.includes('leave') || formData.reason) {
      const reason = formData.reason || subject
      const days = formData.numberOfDays || formData.days
      const startDate = formData.startDate
      const endDate = formData.endDate

      let description = `Leave request for ${reason.toLowerCase()}`
      
      if (days) {
        description += ` covering ${days} day${days > 1 ? 's' : ''}`
      }
      
      if (startDate && endDate) {
        description += ` from ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}`
      }

      description += '. All necessary arrangements have been made to ensure work continuity during this period.'

      return description
    }

    // Task-related descriptions
    if (lowerSubject.includes('task') || formData.title) {
      const title = formData.title || subject
      const status = formData.status || 'pending'
      const priority = formData.priority || 'medium'

      return `Task: ${title}. Status: ${status}. Priority: ${priority}. This task requires attention and completion within the specified timeframe.`
    }

    // Document descriptions
    if (lowerSubject.includes('document') || formData.name) {
      const name = formData.name || subject
      const type = formData.type || 'document'

      return `This ${type} contains important information related to ${name}. Please review and keep for your records.`
    }

    // Department descriptions
    if (lowerSubject.includes('department') || formData.departmentName) {
      const name = formData.departmentName || subject
      const manager = formData.managerName

      let desc = `${name} department`
      if (manager) {
        desc += ` managed by ${manager}`
      }
      desc += '. This department handles various organizational functions and responsibilities.'

      return desc
    }

    // User/Employee descriptions
    if (lowerSubject.includes('user') || lowerSubject.includes('employee') || formData.name) {
      const name = formData.name || subject
      const role = formData.role || formData.userRole
      const department = formData.department

      let desc = `${name}`
      if (role) {
        desc += ` - ${role}`
      }
      if (department) {
        desc += ` in ${department} department`
      }
      desc += '.'

      return desc
    }

    // Holiday descriptions
    if (lowerSubject.includes('holiday') || formData.holidayName) {
      const name = formData.holidayName || subject
      const date = formData.date

      let desc = `${name}`
      if (date) {
        desc += ` observed on ${new Date(date).toLocaleDateString()}`
      }
      desc += '. This is a recognized holiday for all employees.'

      return desc
    }

    // Announcement descriptions
    if (lowerSubject.includes('announcement') || formData.title) {
      const title = formData.title || subject
      const priority = formData.priority || 'medium'

      return `Announcement: ${title}. Priority: ${priority}. This announcement contains important information that requires attention from all relevant parties.`
    }

    // Work record descriptions
    if (lowerSubject.includes('work') || lowerSubject.includes('record') || formData.task) {
      const task = formData.task || subject
      const hours = formData.workingHours
      const location = formData.workLocation

      let desc = `Work record: ${task}`
      if (hours) {
        desc += ` - ${hours} hour${hours !== 1 ? 's' : ''}`
      }
      if (location) {
        desc += ` (${location})`
      }
      desc += '.'

      return desc
    }

    // Generic description
    return `Description for ${subject}: This item requires attention and proper documentation. Please ensure all relevant details are included for future reference.`
  }

  /**
   * Get suggestions based on current context
   */
  getSuggestions(context: AIContext): string[] {
    const suggestions: string[] = []

    if (context.currentPage) {
      suggestions.push(`Navigate from ${context.currentPage}`)
    }

    if (context.formData) {
      suggestions.push('Generate description')
      suggestions.push('Auto-fill form')
    }

    suggestions.push('Show help')
    suggestions.push('View statistics')

    return suggestions
  }

  /**
   * Extract entities from text (simple pattern matching)
   */
  extractEntities(text: string): {
    dates: string[]
    numbers: number[]
    keywords: string[]
  } {
    const datePattern = /\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/g
    const numberPattern = /\d+/g

    return {
      dates: text.match(datePattern) || [],
      numbers: (text.match(numberPattern) || []).map(Number),
      keywords: text
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length > 3),
    }
  }
}

// Export singleton instance
export const aiAssistant = new LocalAIAssistant()

// Export helper functions
export function generateDescriptionForForm(
  formType: string,
  formData: Record<string, any>
): string {
  return aiAssistant.generateDescription(formType, { formData })
}

export async function processChatMessage(
  message: string,
  context?: AIContext
): Promise<string> {
  return aiAssistant.processMessage(message, context)
}
