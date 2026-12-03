export default function Highlights({ items }) {
  return (
    <ul className="mt-8 hidden flex-col gap-5 text-left md:flex">
      {items.map(({ Icon, title, text }) => (
        <li key={title} className="flex items-start gap-4">
          <span className="flex p-2  text-slate">
            <Icon className="size-6"/>
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{title}</p>
            <p className="mt-0.5 text-sm  text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
