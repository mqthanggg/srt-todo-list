export type PercentageTone = 'green' | 'purple' | 'orange' | 'red';

export function getPercentageTone(percentage: number): PercentageTone {
  if (percentage >= 80) return 'green';
  if (percentage >= 60) return 'purple';
  if (percentage >= 30) return 'orange';
  return 'red';
}

function getToneColor(tone: PercentageTone): string {
  if (tone === 'green') return 'var(--color-success)';
  if (tone === 'purple') return 'var(--color-accent)';
  if (tone === 'orange') return 'var(--color-warning)';
  return 'var(--color-overdue)';
}

interface CircularProgressProps {
  percentage: number;
  tone: PercentageTone;
}

export function CircularProgress({ percentage, tone }: CircularProgressProps) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="circular-progress" aria-label={`${percentage}% complete`}>
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth="4"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={getToneColor(tone)}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 28 28)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className={`circular-progress-label tone-${tone}`}>{percentage}%</span>
    </div>
  );
}
