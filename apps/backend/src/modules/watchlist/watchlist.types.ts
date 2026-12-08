type Watchlist = {
    name: string;
    description?: string;
};

type WatchlistCoin = {
    watchlistId: string;
    coinId: string;
    name: string;
    symbol: string;
    imageUrl: string;
};

type WatchlistCoinsQueryParams = {
    watchlistId: string;
};

export type { Watchlist, WatchlistCoin, WatchlistCoinsQueryParams };
