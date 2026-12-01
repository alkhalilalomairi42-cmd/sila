type PageHeaderProps = {
  title: string;
  subtitle?: string;
};

/**
 * The gradient hero at the top of every main screen. It bleeds to the
 * edges of the padded page and curves at the bottom, giving each screen a
 * calm, branded anchor. White text adapts to dark mode through the token.
 */
export const PageHeader = ({ title, subtitle }: PageHeaderProps) => (
  <header className="-mx-4 rounded-b-[26px] bg-gradient-to-bl from-primary to-accent px-5 pb-5 pt-7 text-primary-foreground shadow-[0_10px_26px_-14px_rgba(20,30,60,0.45)]">
    <h1 className="text-[23px] font-bold leading-snug">{title}</h1>
    {subtitle ? <p className="mt-1 text-sm text-primary-foreground/80">{subtitle}</p> : null}
  </header>
);
