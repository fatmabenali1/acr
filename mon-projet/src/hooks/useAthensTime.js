import { useEffect, useState } from 'react'

const timeZone = 'Europe/Athens'
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  weekday: 'short',
  day: '2-digit',
  month: 'short',
})
const zoneFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  timeZoneName: 'short',
})

const initialTime = {
  time: '--:--:--',
  date: '',
  zone: '',
  isAfterHours: false,
}

function getAthensTime(now) {
  const timeParts = timeFormatter.formatToParts(now)
  const hour = Number(timeParts.find((part) => part.type === 'hour').value)
  const zone = zoneFormatter.formatToParts(now).find((part) => part.type === 'timeZoneName').value

  return {
    time: timeFormatter.format(now),
    date: dateFormatter.format(now).toUpperCase(),
    zone,
    isAfterHours: hour < 7 || hour >= 23,
  }
}

export function useAthensTime() {
  const [athensTime, setAthensTime] = useState(initialTime)

  useEffect(() => {
    let timeoutId

    const updateTime = () => {
      timeoutId = undefined
      if (document.visibilityState !== 'visible') return

      const now = Date.now()
      setAthensTime(getAthensTime(new Date(now)))
      timeoutId = window.setTimeout(updateTime, 1000 - (now % 1000))
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateTime()
      } else if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId)
        timeoutId = undefined
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    if (document.visibilityState === 'visible') updateTime()

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [])

  return athensTime
}
