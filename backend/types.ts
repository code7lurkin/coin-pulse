export type Coin = {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  market_cap: number
  market_cap_rank: number | null
  price_change_percentage_24h: number | null
  sparkline_in_7d?: { price: number[] }
  total_volume: number | null
  high_24h: number | null
  low_24h: number | null
}

type Usd = { usd?: number }

export type CoinById = {
  id: string
  symbol: string
  name: string
  description?: { en?: string }
  image?: { large?: string }
  market_cap_rank?: number | null
  links?: { homepage?: string[] }
  market_data?: {
    current_price?: Usd
    market_cap?: Usd
    high_24h?: Usd
    low_24h?: Usd
    ath?: Usd
    price_change_percentage_24h?: number | null
    circulating_supply?: number | null
    total_supply?: number | null
    max_supply?: number | null
  }
}

// what our own API returns for a coin page
export type CoinDetail = {
  id: string
  symbol: string
  name: string
  image: string
  description: string
  marketCapRank: number | null
  homepage: string | null
  currentPrice: number | null
  marketCap: number | null
  high24h: number | null
  low24h: number | null
  priceChange24hPct: number | null
  ath: number | null
  circulatingSupply: number | null
  totalSupply: number | null
  maxSupply: number | null
}

export type Trending = {
    item: {
        id: string,
        name: string,
        large: string,
        data: {
            price: number
        }
    }
}


export type Candle = {
  time: number // milliseconds
  open: number
  high: number
  low: number
  close: number
}