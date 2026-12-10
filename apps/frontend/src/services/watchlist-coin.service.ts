import { secretTerminalClient } from "@/lib/api-client";
import { secretTerminalEndpoints } from "@/lib/endpoints";

async function retrieveWatchlistCoinsByWatchlistId(params: Record<string, string | null | undefined>) {
    return await secretTerminalClient.get(secretTerminalEndpoints.watchlistCoins, { params: params });
}

async function addWatchlistCoin(apiBody: Record<string, string | null | undefined>) {
    return await secretTerminalClient.post(secretTerminalEndpoints.watchlistCoins, apiBody);
}

async function deleteWatchlistCoin(watchlistCoinId: string) {
    return await secretTerminalClient.delete(`${secretTerminalEndpoints.watchlistCoins}/${watchlistCoinId}`);
}

export { retrieveWatchlistCoinsByWatchlistId, addWatchlistCoin, deleteWatchlistCoin };
