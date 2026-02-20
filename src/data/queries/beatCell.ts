import { zql } from 'on-zero'

export const allCells = () => {
  return zql.beat_cell.orderBy('rowIdx', 'asc')
}
