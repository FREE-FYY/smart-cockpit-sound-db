import type { CSSProperties } from 'react';
import './ShinyText.css';

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
  color?: string;
  shineColor?: string;
  spread?: number;
  direction?: 'left' | 'right';
  delay?: number;
}

type ShinyTextStyle = CSSProperties & {
  '--shiny-color': string;
  '--shiny-highlight': string;
  '--shiny-angle': string;
  '--shiny-duration': string;
  '--shiny-delay': string;
};

const ShinyText = ({
  text,
  disabled = false,
  speed = 2,
  className = '',
  color = '#b5b5b5',
  shineColor = '#ffffff',
  spread = 120,
  direction = 'left',
  delay = 0
}: ShinyTextProps) => {
  const style: ShinyTextStyle = {
    '--shiny-color': color,
    '--shiny-highlight': shineColor,
    '--shiny-angle': `${spread}deg`,
    '--shiny-duration': `${Math.max(0.1, speed)}s`,
    '--shiny-delay': `${Math.max(0, delay)}s`,
    animationDirection: direction === 'left' ? 'normal' : 'reverse'
  };

  return (
    <span className={`shiny-text ${disabled ? 'shiny-text--disabled' : ''} ${className}`} style={style}>
      {text}
    </span>
  );
};

export default ShinyText;
