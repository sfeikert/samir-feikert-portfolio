import { forwardRef } from 'react';

const SIZE_CLASSES = {
  nav: 'min-h-[40px] sm:min-h-[38px] px-3 min-[360px]:px-4 sm:px-[18px] py-2 text-[13.5px] sm:text-[14.5px] tracking-[0.01em]',
  hero: 'min-h-[46px] sm:min-h-[50px] min-w-[11.5rem] sm:min-w-[14.5rem] max-w-full px-6 sm:px-8 py-2.5 text-[14px] sm:text-[15.5px] tracking-[0.015em]',
  icon: 'w-[48px] h-[48px] sm:w-[50px] sm:h-[50px] p-0',
  iconSm: 'w-[40px] h-[40px] p-0',
  arrow: 'w-[46px] h-[46px] sm:w-[50px] sm:h-[50px] lg:w-[56px] lg:h-[56px] p-0',
  close: 'w-[44px] h-[44px] p-0',
};

export const LiquidGlassButton = forwardRef(function LiquidGlassButton(
  {
    href,
    size = 'nav',
    type = 'button',
    sheen = true,
    className = '',
    contentClassName = '',
    children,
    ...props
  },
  ref
) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.nav;
  const Comp = href ? 'a' : 'button';

  return (
    <Comp
      ref={ref}
      href={href}
      type={href ? undefined : type}
      className={`sf-liquid-btn group ${sizeClass} ${className}`.trim()}
      {...props}
    >
      <span aria-hidden="true" className="sf-liquid-glass-surface" />
      {sheen && <span aria-hidden="true" className="sf-liquid-glass-sheen" />}
      <span
        className={`relative z-10 inline-flex items-center pointer-events-none ${contentClassName || 'justify-center gap-2'}`.trim()}
      >
        {children}
      </span>
    </Comp>
  );
});

export const LiquidButton = LiquidGlassButton;
export default LiquidGlassButton;
