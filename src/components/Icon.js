import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

// Lucide (ISC): the original 24px SVG geometry, without a full icon package.
const paths = {
  house: ['M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8', 'M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  'book-open': ['M12 5v16', 'M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z'],
  'messages-square': ['M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z', 'M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1'],
  'chart-no-axes-column': ['M5 21v-6', 'M12 21V3', 'M19 21V9'],
  'user-round': ['M20 21a8 8 0 0 0-16 0'],
  'arrow-left': ['m12 19-7-7 7-7', 'M19 12H5'],
  'chevron-right': ['m9 18 6-6-6-6'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
};
export default function Icon({ name, size = 24, color = colors.text }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {name === 'user-round' && <Circle cx="12" cy="8" r="5" />}
      {name === 'users' && <Circle cx="9" cy="7" r="4" />}
      {(paths[name] || []).map((d) => <Path key={d} d={d} />)}
    </Svg>
  );
}
