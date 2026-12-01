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
  price_change_percentage_1h_in_currency: number 
  price_change_percentage_7d_in_currency: number 
}



export type CoinById = {
    id: string;
    symbol: string;
    name: string;

    image: {
        thumb: string;
        small: string;
        large: string;
    };

    market_cap_rank: number | null;

    description: {
        en: string;
    };

    market_data: {
        current_price: {
            usd: number;
        };

        market_cap: {
            usd: number;
        };

        total_volume: {
            usd: number;
        };

        high_24h: {
            usd: number;
        };

        low_24h: {
            usd: number;
        };

        price_change_percentage_24h: number | null;

        circulating_supply: number;

        total_supply: number | null;

        max_supply: number | null;
    };
};


export type Trending = {
    item: {
        id: string,
        name: string,
        symbol: string,
        large: string,
        data: {
            price: number
        }
    }
}

export type candle = {
    time: number 
    open: number
    high: number
    low: number
    close: number
}

export type PriceAlertData = {
    id: string;
    coin_id: string;
    target_price: string | number;
    condition: "above" | "below";
    created_at: string;
};