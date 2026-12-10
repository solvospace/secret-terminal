import { secretTerminalClient } from "@/lib/api-client";
import { secretTerminalEndpoints } from "@/lib/endpoints";

async function retrieveWatchlists() {
    return await secretTerminalClient.get(secretTerminalEndpoints.watchlists);
}

async function addWatchlist(apiBody: Record<string, string>) {
    return await secretTerminalClient.post(secretTerminalEndpoints.watchlists, apiBody);
}

async function updateWatchlist(watchlistId: string, apiBody: Record<string, string>) {
    return await secretTerminalClient.patch(`${secretTerminalEndpoints.watchlists}/${watchlistId}`, apiBody);
}

async function deleteWatchlist(watchlistId: string) {
    return await secretTerminalClient.delete(`${secretTerminalEndpoints.watchlists}/${watchlistId}`);
}

export { retrieveWatchlists, addWatchlist, updateWatchlist, deleteWatchlist };
