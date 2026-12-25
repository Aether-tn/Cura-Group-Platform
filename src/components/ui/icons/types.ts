import type { ReactNode, SVGProps } from 'react';

export type IconMode = 'auto' | 'light' | 'dark';

export type IconName =
  | 'home'
  | 'menu'
  | 'back'
  | 'next'
  | 'arrow'
  | 'expand'
  | 'close'
  | 'search'
  | 'language'
  | 'plus'
  | 'check'
  | 'edit'
  | 'trash'
  | 'eye'
  | 'retry'
  | 'photo'
  | 'image'
  | 'filter'
  | 'garden'
  | 'pool'
  | 'cleaning'
  | 'intervention'
  | 'property'
  | 'address'
  | 'user'
  | 'team'
  | 'mail'
  | 'phone'
  | 'notification'
  | 'message'
  | 'calendar'
  | 'time'
  | 'document'
  | 'list'
  | 'payment'
  | 'history'
  | 'lock'
  | 'security'
  | 'alert'
  | 'info'
  | 'settings'
  | 'logout'
  | 'eyeOff'
  | 'arrowUpRight'
  | 'sun'
  | 'moon'
  | 'archive'
  | 'power'
  | 'powerOff'
  | 'minus'
  | 'save'
  | 'briefcase'
  | 'userPlus'
  | 'equipment'
  | 'panelClose'
  | 'panelOpen';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'ref' | 'name'> & {
  size?: number | string;
  strokeWidth?: number | string;
  mode?: IconMode;
};

export type UiIcon = (props: IconProps) => ReactNode;
