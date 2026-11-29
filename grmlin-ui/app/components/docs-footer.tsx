export function DocsFooter() {
  return (
    <div className="border-t border-border/40 pt-6 pb-6 mt-12">
      <p className="text-center text-xs text-muted-foreground">
        Grmlin UI · MIT · built on{" "}
        <a
          href="https://github.com/akash3444/basecn"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground hover:text-primary"
        >
          basecn
        </a>{" "}
        by Akash Moradiya · docs by{" "}
        <a
          href="https://fumadocs.dev/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground hover:text-primary"
        >
          Fumadocs
        </a>
      </p>
    </div>
  );
}
