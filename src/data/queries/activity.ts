import { zql } from 'on-zero'

export const recentActivity = () => {
  return zql.activity.orderBy('createdAt', 'desc').limit(50)
}
