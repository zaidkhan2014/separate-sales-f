interface SubscribedBadgeProps {
  subscribed?: boolean | null
}

export function SubscribedBadge({ subscribed }: SubscribedBadgeProps) {
  if (!subscribed) return null

  return (
    <span
      className="inline-flex shrink-0 items-center rounded border border-amber-500/40 bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800"
      aria-label="Subscribed"
    >
      Sub
    </span>
  )
}
