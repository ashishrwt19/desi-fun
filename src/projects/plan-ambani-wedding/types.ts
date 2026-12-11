export type WeddingCategory = 'all' | 'food' | 'entertainment' | 'flex' | 'mega';

export interface WeddingItem {
  id: string;
  name: string;
  emoji: string;
  /** Exact integer price in Lakhs (100 Lakhs = 1 Crore) to avoid float bugs */
  priceLakhs: number;
  category: Exclude<WeddingCategory, 'all'>;
  tagline: string;
  reaction: string;
  bg: string;
  maxLimit?: number;
}
