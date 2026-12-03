import Card from "./Card";

interface PageHeaderProps {
  title: string;
  description?: string;
}

/** Title card at the top of an app page. */
export default function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <Card className="p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
      {description && (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{description}</p>
      )}
    </Card>
  );
}