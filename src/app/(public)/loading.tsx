export default function PublicLoading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4"
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute h-12 w-12 rounded-full border-4 border-primary/20 border-t-accent animate-spin" />
        <span className="h-3 w-3 rounded-full bg-primary" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Loading Vedhamya Travels...
      </p>
    </div>
  );
}
