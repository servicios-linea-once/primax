import { defineComponent, ref, watch, type SlotsType } from 'vue'
import { createPresence } from '../internal/presence'

export interface PXPresenceProps {
  present: boolean
  forceMount?: boolean
}

export interface PXPresenceSlotProps {
  present: boolean
  leaving: boolean
  complete: () => void
}

export const PXPresence = defineComponent({
  name: 'PXPresence',
  props: {
    present: {
      type: Boolean,
      required: true,
    },
    forceMount: {
      type: Boolean,
      default: false,
    },
  },
  emits: {
    afterLeave: () => true,
  },
  slots: Object as SlotsType<{
    default?: (props: PXPresenceSlotProps) => unknown
  }>,
  setup(props, { emit, slots }) {
    const mounted = ref(props.present)
    const leaving = ref(false)
    let activeToken = 0

    const presence = createPresence(() => {
      leaving.value = false
      if (!props.forceMount) mounted.value = false
      emit('afterLeave')
    })

    if (props.present) {
      activeToken = presence.setOpen(true)
    }

    watch(
      () => props.present,
      (open) => {
        if (open) {
          activeToken = presence.setOpen(true)
          mounted.value = true
          leaving.value = false
          return
        }
        if (!mounted.value) return
        activeToken = presence.setOpen(false)
        leaving.value = true
      },
      // Advance generation token synchronously so same-tick reopen invalidates stale complete().
      { flush: 'sync' },
    )

    watch(
      () => props.forceMount,
      (force) => {
        if (!force && !props.present && !leaving.value) {
          mounted.value = false
        }
      },
      { flush: 'sync' },
    )

    return () => {
      if (!mounted.value && !props.forceMount) return null
      const token = activeToken
      const rendered = slots.default?.({
        present: props.present,
        leaving: leaving.value,
        complete: () => presence.complete(token),
      })
      if (Array.isArray(rendered) && rendered.length === 1) return rendered[0]
      return rendered ?? null
    }
  },
})
