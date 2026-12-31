import type { Island, Item } from '../types'
import { BAKERY_ITEMS, BAKERY_LINES, bakery } from './bakery'
import { CLEAN_ITEMS, CLEAN_LINES, clean } from './clean'
import { JOBS_ITEMS, JOBS_LINES, jobs } from './jobs'
import { MARKET_ITEMS, MARKET_LINES, market } from './market'
import { SENSES_ITEMS, SENSES_LINES, senses } from './senses'

export const BIG_ISLANDS: Island[] = [market, bakery, clean, senses, jobs]
/** the words of the big islands that are not food */
export const BIG_ITEMS: Item[] = [...MARKET_ITEMS, ...BAKERY_ITEMS, ...CLEAN_ITEMS, ...SENSES_ITEMS, ...JOBS_ITEMS]
/** voice lines of their games */
export const BIG_LINES = [...MARKET_LINES, ...BAKERY_LINES, ...CLEAN_LINES, ...SENSES_LINES, ...JOBS_LINES]
