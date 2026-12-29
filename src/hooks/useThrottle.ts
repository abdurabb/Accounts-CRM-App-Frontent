import { useEffect, useRef } from 'react'
import { throttle } from '../utils/throttle'

export function useThrottle<Args extends unknown[]>(
  callback: (...args: Args) => void,
  waitMs = 200,
) {
  const callbackRef = useRef(callback)
  const throttledRef = useRef<ReturnType<typeof throttle<Args>> | null>(null)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    const throttled = throttle((...args: Args) => {
      callbackRef.current(...args)
    }, waitMs)
    throttledRef.current = throttled

    return () => {
      throttled.cancel()
      throttledRef.current = null
    }
  }, [waitMs])

  return (...args: Args) => {
    throttledRef.current?.(...args)
  }
}
