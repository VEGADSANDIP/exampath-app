import './icons.css';
import type { ComponentType, CSSProperties } from 'react';
import {
  PiHouse, PiHouseDuotone, PiBookOpenText, PiBookOpenTextDuotone, PiCheckSquare, PiCheckSquareDuotone,
  PiMapPin, PiMapPinDuotone, PiCalendarBlank, PiCalendarBlankDuotone, PiBell, PiBellDuotone,
  PiGear, PiGearDuotone, PiPencilSimple, PiPencilSimpleDuotone, PiArrowLeft, PiArrowLeftDuotone,
  PiMagnifyingGlass, PiMagnifyingGlassDuotone, PiFunnel, PiFunnelDuotone, PiPlus, PiPlusDuotone,
  PiX, PiXDuotone, PiCopy, PiCopyDuotone, PiScissors, PiScissorsDuotone, PiGitMerge, PiGitMergeDuotone,
  PiTimer, PiTimerDuotone, PiPencilLine, PiPencilLineDuotone, PiFlame, PiFlameDuotone,
  PiBookOpen, PiBookOpenDuotone, PiFileText, PiFileTextDuotone, PiArrowsClockwise, PiArrowsClockwiseDuotone,
  PiLink, PiLinkDuotone, PiCloud, PiCloudDuotone, PiDotsThree, PiDotsThreeDuotone, PiCheck, PiCheckDuotone,
  PiTrash, PiTrashDuotone, PiWarning, PiWarningDuotone, PiCaretDown, PiCaretDownDuotone, PiUser, PiUserDuotone,
  PiUploadSimple, PiUploadSimpleDuotone, PiDownloadSimple, PiDownloadSimpleDuotone, PiSun, PiSunDuotone,
  PiMoon, PiMoonDuotone, PiPalette, PiPaletteDuotone, PiFolder, PiFolderDuotone, PiListBullets, PiListBulletsDuotone,
} from 'react-icons/pi';

type Cmp = ComponentType<{ size?: number | string; style?: CSSProperties; className?: string; 'aria-hidden'?: boolean }>;
/* નામ → [પાતળું (regular), ડ્યુઓટોન] — Phosphor Icons */
const MAP = {
  home: [PiHouse, PiHouseDuotone], exams: [PiBookOpenText, PiBookOpenTextDuotone], mock: [PiCheckSquare, PiCheckSquareDuotone],
  map: [PiMapPin, PiMapPinDuotone], calendar: [PiCalendarBlank, PiCalendarBlankDuotone], bell: [PiBell, PiBellDuotone],
  settings: [PiGear, PiGearDuotone], edit: [PiPencilSimple, PiPencilSimpleDuotone], back: [PiArrowLeft, PiArrowLeftDuotone],
  search: [PiMagnifyingGlass, PiMagnifyingGlassDuotone], filter: [PiFunnel, PiFunnelDuotone], plus: [PiPlus, PiPlusDuotone],
  close: [PiX, PiXDuotone], copy: [PiCopy, PiCopyDuotone], split: [PiScissors, PiScissorsDuotone], merge: [PiGitMerge, PiGitMergeDuotone],
  test: [PiTimer, PiTimerDuotone], practice: [PiPencilLine, PiPencilLineDuotone], challenge: [PiFlame, PiFlameDuotone],
  read: [PiBookOpen, PiBookOpenDuotone], pdf: [PiFileText, PiFileTextDuotone], revision: [PiArrowsClockwise, PiArrowsClockwiseDuotone],
  link: [PiLink, PiLinkDuotone], cloud: [PiCloud, PiCloudDuotone], more: [PiDotsThree, PiDotsThreeDuotone], check: [PiCheck, PiCheckDuotone],
  trash: [PiTrash, PiTrashDuotone], warn: [PiWarning, PiWarningDuotone], caret: [PiCaretDown, PiCaretDownDuotone], user: [PiUser, PiUserDuotone],
  upload: [PiUploadSimple, PiUploadSimpleDuotone], download: [PiDownloadSimple, PiDownloadSimpleDuotone], sun: [PiSun, PiSunDuotone],
  moon: [PiMoon, PiMoonDuotone], palette: [PiPalette, PiPaletteDuotone], folder: [PiFolder, PiFolderDuotone], list: [PiListBullets, PiListBulletsDuotone],
} satisfies Record<string, [Cmp, Cmp]>;

export type IconName = keyof typeof MAP;
export const ICON_NAMES = Object.keys(MAP) as IconName[];
/* સાઇઝ ફક્ત ત્રણ: 16 (લખાણમાં), 20 (બટન), 24 (મુખ્ય નેવિગેશન) */
export type IconSize = 16 | 20 | 24;

export function Icon({ name, size = 20, duotone = false, className }: { name: IconName; size?: IconSize; duotone?: boolean; className?: string }) {
  const C = MAP[name][duotone ? 1 : 0];
  return <C size={size} className={className} aria-hidden />;
}

/* રંગીન ખાનામાં આઇકન — ટેસ્ટ=વાદળી, પ્રેક્ટિસ=લીલો, ચેલેન્જ=નારંગી, વાંચન=જાંબલી, રિવિઝન=પીરોજી */
export type Tone = 'test' | 'practice' | 'challenge' | 'read' | 'revision' | 'danger' | 'neutral';
export function IconTile({ name, tone = 'neutral', size = 'md', duotone = true }: { name: IconName; tone?: Tone; size?: 'md' | 'lg'; duotone?: boolean }) {
  return (
    <span className={`ep-tile ep-tile-${size}`} style={{ ['--tone' as string]: `var(--tone-${tone})` } as CSSProperties}>
      <Icon name={name} size={size === 'lg' ? 24 : 20} duotone={duotone} />
    </span>
  );
}
