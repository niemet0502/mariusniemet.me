export function PassageText({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="flex flex-col gap-4 font-serif text-[17px] leading-[1.75] text-ink">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  )
}
