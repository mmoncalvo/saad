export function SiteFooter({ name, shortName }: { name: string; shortName: string }) {
  return (
    <footer className="border-t border-border/60 py-8 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{name}</p>
        <p className="tabular-nums">
          © {new Date().getFullYear()} {shortName}
        </p>
      </div>
    </footer>
  );
}
