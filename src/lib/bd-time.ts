// Helpers for formatting times in Bangladesh timezone (UTC+6, no DST)

const BD_OFFSET_MINUTES = 6 * 60

function toBangladeshDate(dateInput: string | Date) {
  const utcDate = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  // Convert from UTC -> BD (UTC+6). If the incoming date is already local,
  // the server is most likely sending UTC, so this still corrects the 6h gap.
  const bdMs = utcDate.getTime() + BD_OFFSET_MINUTES * 60 * 1000
  return new Date(bdMs)
}

export function formatBdTime(dateInput: string | Date, options?: Intl.DateTimeFormatOptions) {
  const bdDate = toBangladeshDate(dateInput)

  return bdDate.toLocaleTimeString('en-BD', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    ...(options || {}),
  })
}

export function formatBdDate(dateInput: string | Date, options?: Intl.DateTimeFormatOptions) {
  const bdDate = toBangladeshDate(dateInput)

  return bdDate.toLocaleDateString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    ...(options || {}),
  })
}


