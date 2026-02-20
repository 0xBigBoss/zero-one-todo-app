import { zql } from 'on-zero'

export const onlineUsers = () => {
  return zql.presence.orderBy('lastSeen', 'desc')
}
