type ProgressBarProps = {
  /** 0 to 100. */
  percent: number;
  label: string;
};

export const ProgressBar = ({ percent, label }: ProgressBarProps) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={percent}
    className="h-2 overflow-hidden rounded-full bg-muted"
  >
    <div
      className="h-full rounded-full bg-gradient-to-l from-primary to-accent transition-[width]"
      style={{ width: `${percent}%` }}
    />
  </div>
);
