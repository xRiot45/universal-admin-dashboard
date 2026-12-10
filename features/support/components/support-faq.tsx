import { SUPPORT_FAQ } from "../config/support-faq"

export function SupportFaq() {
  return (
    <section aria-labelledby="support-faq-title" className="space-y-3">
      <div>
        <h2
          id="support-faq-title"
          className="text-lg font-semibold tracking-[-0.01em]"
        >
          Help center
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Short answers about this demo support flow.
        </p>
      </div>
      <div className="divide-y divide-border/60 rounded-xl border border-border/70 bg-card">
        {SUPPORT_FAQ.map((item) => (
          <details key={item.id} className="group px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              {item.question}
              <span
                aria-hidden="true"
                className="text-muted-foreground transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
