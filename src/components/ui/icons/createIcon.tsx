import { forwardRef } from 'react';
import { Icon } from './Icon';
import type { IconName, IconProps } from './types';

export function createIcon(name: IconName, displayName: string) {
  const Base = forwardRef<SVGSVGElement, IconProps>(function BaseIcon(props, ref) {
    return <Icon ref={ref} {...props} name={name} />;
  });
  Base.displayName = displayName;

  const Light = forwardRef<SVGSVGElement, IconProps>(function LightIcon(props, ref) {
    return <Icon ref={ref} {...props} name={name} mode="light" />;
  });
  Light.displayName = `${displayName}Light`;

  const Dark = forwardRef<SVGSVGElement, IconProps>(function DarkIcon(props, ref) {
    return <Icon ref={ref} {...props} name={name} mode="dark" />;
  });
  Dark.displayName = `${displayName}Dark`;

  return { Base, Light, Dark };
}