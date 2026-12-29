type ThrottledFn<Args extends unknown[]> = ((...args: Args) => void) & {
  cancel: () => void
}

export function throttle<Args extends unknown[]>(
  fn: (...args: Args) => void,
  waitMs: number,
): ThrottledFn<Args> {
  let lastCall = 0
  let timeoutId: number | null = null
  let lastArgs: Args | null = null

  const invoke = () => {
    lastCall = Date.now()
    timeoutId = null
    if (lastArgs) fn(...lastArgs)
  }

  const throttled = ((...args: Args) => {
    lastArgs = args
    const remaining = waitMs - (Date.now() - lastCall)
    if (remaining <= 0) {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
        timeoutId = null
      }
      invoke()
      return
    }
    if (timeoutId === null) {
      timeoutId = window.setTimeout(invoke, remaining)
    }
  }) as ThrottledFn<Args>

  throttled.cancel = () => {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  return throttled
}
