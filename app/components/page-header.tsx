export function PageHeader({
  title,
  children,
}: {
  title: string
  children?: React.ReactNode
}) {
  return (
    <header>
      <h1 className="text-[clamp(26px,7vw,32px)] leading-[1.15] font-bold tracking-[-0.025em] text-ink">
        {title}
      </h1>
      {children && (
        <div className="mt-4 text-[15px] leading-[1.65] text-body">{children}</div>
      )}
    </header>
  )
}
