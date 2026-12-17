/**
 * Browser half of the "thinking expanded by default" bundle.
 *
 * Chat builds every Think row from the shared disclosure primitive, and that
 * primitive starts closed with no preference or hook the Host can set. The row
 * is an expandable control, so this bundle opens a row once when Chat creates
 * it, then leaves it alone: a row the reader collapses stays collapsed, and a
 * row re-created later is opened again.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-expand-thinking',
  factory() {
    /** Collapsed, expandable Think rows of the Chat transcript. */
    const CLOSED_THINK_ROW = '[data-variant="think"] [data-disclosure-row][aria-expanded="false"]'
    /** Rows opened per animation frame, so a long restored Session stays responsive. */
    const ROWS_PER_FRAME = 12

    return {
      apply(ctx) {
        ctx.effect(() => {
          const opened = new WeakSet()
          let frame = 0
          let observer
          let disposed = false

          const openRows = () => {
            frame = 0
            if (disposed) return
            const pending = []
            for (const row of document.querySelectorAll(CLOSED_THINK_ROW)) {
              if (opened.has(row)) continue
              opened.add(row)
              pending.push(row)
            }
            for (const row of pending.slice(0, ROWS_PER_FRAME)) row.click()
            if (pending.length > ROWS_PER_FRAME) schedule()
          }

          const schedule = () => {
            if (disposed || frame !== 0) return
            frame = requestAnimationFrame(openRows)
          }

          /** Watch the document for newly mounted rows; Chat virtualizes long transcripts. */
          const attach = () => {
            if (disposed || observer !== undefined || document.body === null) return
            observer = new MutationObserver(schedule)
            observer.observe(document.body, {
              attributes: true,
              attributeFilter: ['aria-expanded'],
              childList: true,
              subtree: true,
            })
            schedule()
          }

          if (document.body === null) document.addEventListener('DOMContentLoaded', attach, { once: true })
          else attach()

          return () => {
            disposed = true
            document.removeEventListener('DOMContentLoaded', attach)
            if (observer !== undefined) observer.disconnect()
            if (frame !== 0) cancelAnimationFrame(frame)
          }
        })
      },
    }
  },
})
