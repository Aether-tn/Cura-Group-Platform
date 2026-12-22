import { cardVariants } from '@/components/ui/card';

export const adminIdentityQueryKey = (tenantId: string | null) => ['admin-identity', tenantId];

export const adminWorkspaceClass = [
  'admin-workspace flex min-h-svh bg-[#f5f5f5] text-[#171717] max-md:block',
  'dark:bg-[#111111] dark:text-[#f4f4f4]',
  '[--cg-primary-900:#111111] [--cg-primary-700:#111111] [--cg-primary-600:#2a2a2a] [--cg-primary-650:#111111] [--cg-primary-100:#f0f0f0] [--cg-primary-50:#f7f7f7]',
  '[--color-primary:#111111] [--color-primary-foreground:#ffffff] [--color-ring:#111111]',
  '[--color-card:#ffffff] [--color-card-foreground:#171717] [--color-border:#e5e5e5]',
  '[--color-muted:#f0f0f0] [--color-muted-foreground:#737373]',
  '[--color-background:#ffffff] [--color-foreground:#171717]',
  'dark:[--cg-primary-900:#f4f4f4] dark:[--cg-primary-700:#f4f4f4] dark:[--cg-primary-600:#e0e0e0] dark:[--cg-primary-650:#f4f4f4] dark:[--cg-primary-100:#2a2a2a] dark:[--cg-primary-50:#1c1c1c]',
  'dark:[--color-primary:#f4f4f4] dark:[--color-primary-foreground:#111111] dark:[--color-ring:#f4f4f4]',
  'dark:[--color-card:#1a1a1a] dark:[--color-card-foreground:#f4f4f4] dark:[--color-border:#2e2e2e]',
  'dark:[--color-muted:#2a2a2a] dark:[--color-muted-foreground:#a3a3a3]',
  'dark:[--color-background:#111111] dark:[--color-foreground:#f4f4f4]',
].join(' ');

export const adminSectionPageClass = 'admin-section-page mx-auto w-[min(100%,1120px)] max-md:p-3.5';

export const adminSectionHeaderClass = 'mb-5 max-md:mb-3.5 max-md:hidden';

export const adminSectionTitleClass = 'm-0 text-[22px] font-bold max-md:text-lg';

export const adminSectionDescriptionClass =
  'mt-[5px] mb-0 text-[13px] text-[#737373] max-md:hidden dark:text-[#a3a3a3]';

export const adminShortcutIconClass =
  'admin-dashboard__shortcut-icon max-md:grid max-md:h-[30px] max-md:w-[30px] max-md:shrink-0 max-md:place-items-center max-md:rounded-[9px] max-md:bg-[#f0f0f0] max-md:text-[#111111] dark:max-md:bg-[#2a2a2a] dark:max-md:text-[#f4f4f4]';

export const adminSettingsItemClass = cardVariants({
  className: 'flex min-h-[78px] items-center gap-3 p-3.5 text-inherit no-underline',
});

export const adminStatusSuccessClass =
  'bg-[#e2f4e9] text-[#16814b] dark:bg-emerald-500/15 dark:text-emerald-300';
export const adminStatusInfoClass =
  'bg-[#e4eef9] text-[#2f6190] dark:bg-sky-500/15 dark:text-sky-300';
export const adminStatusWarningClass =
  'bg-[#fff1d2] text-[#a56a00] dark:bg-amber-500/15 dark:text-amber-300';
export const adminStatusDangerClass =
  'bg-[#fdecec] text-[#ad4444] dark:bg-red-500/15 dark:text-red-300';
export const adminStatusMutedClass =
  'bg-[#f0f0f0] text-[#737373] dark:bg-[#2a2a2a] dark:text-[#a3a3a3]';

export const adminFocusRingClass =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] dark:focus-visible:outline-[#f4f4f4]';
