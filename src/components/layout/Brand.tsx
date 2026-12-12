export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span className="brand-dot" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z" fill="var(--on-primary)" fillOpacity="0.95"/><circle cx="12" cy="9" r="2.8" fill="var(--primary-deep)"/></svg>
      </span>
      <span>Civic<em>Connect</em></span>
    </span>
  )
}
