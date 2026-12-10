import { useLayoutEffect } from 'react'

let activeDraft: symbol | undefined

export function confirmPlanNavigation() {
  return !activeDraft || window.confirm('Discard unsaved changes to this workout plan?')
}

export function clearPlanDraftGuard() {
  activeDraft = undefined
}

export function usePlanDraftGuard(dirty: boolean) {
  useLayoutEffect(() => {
    if (!dirty) return
    const draft = Symbol('workout-plan')
    activeDraft = draft
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (activeDraft !== draft) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', beforeUnload)
    return () => {
      if (activeDraft === draft) clearPlanDraftGuard()
      window.removeEventListener('beforeunload', beforeUnload)
    }
  }, [dirty])
}
