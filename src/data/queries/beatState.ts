import { zql } from 'on-zero'

export const globalState = () => {
  return zql.beat_state.where('id', '=', 'global').one()
}
