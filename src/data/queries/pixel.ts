import { zql } from 'on-zero'

export const allPixels = () => {
  return zql.pixel.orderBy('rowIdx', 'asc')
}
