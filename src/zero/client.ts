import { createZeroClient } from 'on-zero'
import { schema } from '~/src/data/schema'
import { models } from '~/src/data/generated/models'
import * as groupedQueries from '~/src/data/generated/groupedQueries'

export const { ProvideZero, useQuery, zero } = createZeroClient({
  schema,
  models,
  groupedQueries,
})
