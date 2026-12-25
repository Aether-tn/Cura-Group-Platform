export const forest = {
  100: '#D4E3DF',
  200: '#AACAC0',
  300: '#7FAAA0',
  400: '#4B8779',
  500: '#12614F',
  600: '#105545',
  700: '#0F4B3B',
  800: '#0E3C31',
  900: '#0C2F27',
} as const;

export const lantern = {
  100: '#FBF2DF',
  200: '#F7E4BF',
  300: '#F3D69E',
  400: '#EEC677',
  500: '#E9B44C',
  600: '#C79642',
  700: '#A48239',
  800: '#84692F',
  900: '#625026',
} as const;

export const pool = {
  100: '#D4E5F9',
  200: '#A9CCF2',
  300: '#7EB2EC',
  400: '#4A92E4',
  500: '#1F70DB',
  600: '#1D64BC',
  700: '#0E539D',
  800: '#0D447E',
  900: '#0C355E',
} as const;

export const cleaning = {
  100: '#DEE0E3',
  200: '#BDC3C7',
  300: '#9DA3AB',
  400: '#757D89',
  500: '#495464',
  600: '#3F4A57',
  700: '#3A3F4A',
  800: '#2C343C',
  900: '#222A2F',
} as const;

export const neutral = {
  dark: '#0A2E1F',
  gray: '#5F6B66',
  light: '#E3E2DC',
  background: '#F4F3EE',
} as const;

export const status = {
  success: '#1E8E3E',
  info: '#2563EB',
  warning: '#E0A030',
  error: '#DC2626',
} as const;

export const gradients = {
  forest: 'linear-gradient(135deg, #4B8779, #12614F 48%, #0C2F27)',
  pool: 'linear-gradient(135deg, #4A92E4, #1F70DB 48%, #0C355E)',
  lantern: 'linear-gradient(135deg, #EEC677, #E9B44C 48%, #625026)',
} as const;

export const colors = {
  forest,
  lantern,
  pool,
  cleaning,
  neutral,
  status,
  gradients,
} as const;

export default colors;
