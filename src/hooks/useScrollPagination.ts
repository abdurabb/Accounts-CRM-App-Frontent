import { useEffect, useRef } from 'react'
import { throttle } from '../utils/throttle'

export function useScrollPagination(
  enabled: boolean,
  onLoadMore: () => void,
  rowCount: number,
  throttleMs = 200,
  thresholdPx = 72,
) {
  const listRef = useRef<HTMLDivElement>(null)
  const loadMoreRef = useRef(onLoadMore)

  useEffect(() => {
    loadMoreRef.current = onLoadMore
  }, [onLoadMore])

  useEffect(() => {
    const list = listRef.current
    if (!list) return

    const onScroll = throttle<[]>(() => {
      if (!enabled) return
      if (list.scrollHeight - list.scrollTop - list.clientHeight <= thresholdPx) {
        loadMoreRef.current()
      }
    }, throttleMs)

    list.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => {
      onScroll.cancel()
      list.removeEventListener('scroll', onScroll)
    }
  }, [enabled, rowCount, throttleMs, thresholdPx])

  return listRef
}
