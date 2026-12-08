import './ui.css';
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { Icon, IconTile, type IconName, type Tone } from '../../icons';
import { goBack } from '../../app/routes/router';
import { gu } from '../../i18n/gu';

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; block?: boolean; small?: boolean; icon?: IconName };
export function Button({ variant = 'secondary', block, small, icon, className = '', children, ...rest }: BtnProps) {
  const v = variant === 'primary' ? 'ep-btn-primary' : variant === 'ghost' ? 'ep-btn-ghost' : variant === 'danger' ? 'ep-btn-danger' : '';
  return <button type="button" className={`ep-btn ${v} ${block ? 'ep-btn-block' : ''} ${small ? 'ep-btn-sm' : ''} ${className}`} {...rest}>{icon && <Icon name={icon} size={20} />}{children}</button>;
}

export function IconButton({ icon, label, small, onClick, duotone, className = '' }: { icon: IconName; label: string; small?: boolean; onClick?: () => void; duotone?: boolean; className?: string }) {
  return <button type="button" className={`ep-ib ${small ? 'ep-ib-sm' : ''} ${className}`} aria-label={label} title={label} onClick={onClick}><Icon name={icon} size={20} duotone={duotone} /></button>;
}

/* આખી એપમાં એક જ બેક બટન */
export function BackButton({ fallback = '/' }: { fallback?: string }) {
  return <IconButton icon="back" label={gu.common.back} onClick={() => goBack(fallback)} />;
}
/* આખી એપમાં એક જ એડિટ પેન્સિલ */
export function EditButton({ onClick, label = gu.common.edit }: { onClick?: () => void; label?: string }) {
  return <IconButton icon="edit" label={label} small onClick={onClick} />;
}

export function Pill({ children, tone, icon }: { children: ReactNode; tone?: Tone; icon?: IconName }) {
  return <span className={`ep-pill ${tone ? '' : 'ep-pill-plain'}`} style={tone ? ({ ['--tone' as string]: `var(--tone-${tone})` } as CSSProperties) : undefined}>{icon && <Icon name={icon} size={16} />}{children}</span>;
}
export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return <section className="ep-card">{title && <div className="ep-card-title">{title}</div>}{children}</section>;
}
export function ProgressBar({ pct }: { pct: number }) {
  return <div className="ep-bar" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} /></div>;
}
export function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return <div className="ep-empty"><div>{text}</div>{action}</div>;
}

/* ટેસ્ટ અને ટોપિક — બંને માટે એક જ કાર્ડ (માથે નામ + ટકા, વચ્ચે ચિપ્સ, નીચે એક્શન) */
export interface CardAction { icon: IconName; label: string; tone: Tone; count?: number; onClick?: () => void }
export function ListCard({ title, badge, chips, actions, onOpen, edit, children }: { title: string; badge?: ReactNode; chips?: ReactNode; actions?: CardAction[]; onOpen?: () => void; edit?: ReactNode; children?: ReactNode }) {
  return (
    <article className={`ep-lc ${onOpen ? 'ep-lc-open' : ''}`} onClick={onOpen}>
      <div className="ep-lc-head"><div className="ep-lc-title">{title}</div>{badge}{edit}</div>{children}
      {chips && <div className="ep-lc-chips">{chips}</div>}
      {actions && actions.length > 0 && (
        <div className="ep-lc-acts">
          {actions.map((a) => (
            <button key={a.label} type="button" className="ep-act" onClick={a.onClick}>
              <IconTile name={a.icon} tone={a.tone} size="lg" />
              {a.count ? <b>{a.count}</b> : null}
              {a.label}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
export function Avatar({ src, name, onClick }: { src?: string; name?: string; onClick?: () => void }) {
  return <button type="button" className="ep-avatar" onClick={onClick} aria-label="પ્રોફાઇલ">{src ? <img src={src} alt="" width={44} height={44} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (name || 'E').slice(0, 1).toUpperCase()}</button>;
}
