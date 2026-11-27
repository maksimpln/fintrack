import { Icon, type IconName } from './Icon'
import { categoryPaint } from '../../services/category-colors'
import styles from './CategoryTile.module.css'

/**
 * Плитка категории: иконка цветом категории на 12% подложке.
 * Цвет берётся из названия категории, поэтому одинаков на всех экранах.
 */
export function CategoryTile({ name, icon, size = 36 }: {
  name: string; icon?: string | null; size?: number
}) {
  const paint = categoryPaint(name)
  return (
    <span className={styles.tile} aria-hidden="true"
      style={{ width: size, height: size, background: paint.soft, color: paint.color }}>
      <Icon name={(icon ?? 'wallet') as IconName} size={Math.round(size * 0.52)} />
    </span>
  )
}
