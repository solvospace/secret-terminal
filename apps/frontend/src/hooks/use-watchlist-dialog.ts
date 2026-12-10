"use client";

import { DialogProps } from "@/interfaces/global.interface";
import { Watchlist } from "@/interfaces/watchlist.interface";
import { retrieveCoinList } from "@/services/coin.service";
import { handleError } from "@/services/error.service";
import { retrieveWatchlistCoinsByWatchlistId, deleteWatchlistCoin } from "@/services/watchlist-coin.service";
import { retrieveWatchlists, deleteWatchlist } from "@/services/watchlist.service";
import { StCoin } from "@secret-terminal/types/coin-list.types";
import { useState, useEffect, useRef } from "react";

const watchlistContextMenuList = ["Edit", "View Details", "Delete"].map((name) => {
    return { id: crypto.randomUUID(), name };
});

const watchlistCoinContextMenuList = ["View Details", "Delete"].map((name) => {
    return { id: crypto.randomUUID(), name };
});

type Bindings = DialogProps;

export default function useWatchlistDialog(bindings: Bindings) {
    const { showDialog } = bindings;
    const [fetchingWatchlists, setFetchingWatchlists] = useState<boolean>(true);
    const [fetchingWatchlistCoins, setFetchingWatchlistCoins] = useState<boolean>(false);
    const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
    const [watchlistCoins, setWatchlistCoins] = useState<Record<string, string | boolean | StCoin>[]>([]);
    const [activeWatchlist, setActiveWatchlist] = useState<Record<string, string> | null>(null);
    const [showWatchlistFormDialog, setShowWatchlistFormDialog] = useState<boolean>(false);
    const [showCoinSearchDialog, setShowCoinSearchDialog] = useState<boolean>(false);
    const [deletingItem, setDeletingItem] = useState<boolean>(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
    const [rightClickedItem, setRightClickedItem] = useState<Record<string, string> | null>(null);
    const [fetchingMarketData, setFetchingMarketData] = useState<boolean>(false);
    const [showWatchlistDetailsDialog, setShowWatchlistDetailsDialog] = useState<boolean>(false);
    const [showCoinDetailsDialog, setShowCoinDetailsDialog] = useState<boolean>(false);
    const deleteDialogType = useRef<string | null>(null);
    const selectedWatchlist = useRef<Record<string, string>>(null);

    useEffect(() => {
        if (!showDialog) return;

        fetchWatchlists();
    }, [showDialog]);

    useEffect(() => {
        if (activeWatchlist?.id) fetchWatchlistCoins();
    }, [activeWatchlist?.id]);

    useEffect(() => {
        if (watchlistCoins.length > 0) fetchCoinsMarketData();
    }, [watchlistCoins]);

    function onWatchlistFormDialogClose() {
        selectedWatchlist.current = null;
        fetchWatchlists();
    }

    function onDeleteDialogClose() {
        fetchWatchlists();
    }

    function onCoinSearchDialogClose() {
        fetchWatchlists();
    }

    function onWatchlistClick(watchlist: Record<string, string>) {
        setActiveWatchlist(watchlist);
    }

    async function fetchWatchlists() {
        try {
            const localActiveWatchlist = activeWatchlist;
            setActiveWatchlist(null);

            setFetchingWatchlists(true);
            const response = await retrieveWatchlists();
            setWatchlists(response.data.data);

            if (localActiveWatchlist) {
                setActiveWatchlist(localActiveWatchlist);
            } else if (response.data.data.length > 0) {
                setActiveWatchlist(response.data.data[0]);
            }
        } finally {
            setFetchingWatchlists(false);
        }
    }

    async function fetchWatchlistCoins() {
        if (!activeWatchlist?.id) return;

        try {
            setFetchingWatchlistCoins(true);
            const response = await retrieveWatchlistCoinsByWatchlistId({ watchlistId: activeWatchlist?.id });
            setWatchlistCoins(response.data.data);
        } finally {
            setFetchingWatchlistCoins(false);
        }
    }

    async function fetchCoinsMarketData() {
        try {
            setFetchingMarketData(true);

            const params = {
                symbols: watchlistCoins
                    .map((watchlistCoin) => {
                        return String(watchlistCoin.symbol).toLowerCase();
                    })
                    .toString(),
            };

            const marketDataList = await retrieveCoinList(params);

            watchlistCoins.map((watchlistCoin) => {
                const foundMarketData = marketDataList.find((marketData: StCoin) => {
                    return watchlistCoin.coinId === marketData.id;
                });

                watchlistCoin.marketData = foundMarketData;
                return watchlistCoin;
            });
        } finally {
            setFetchingMarketData(false);
        }
    }

    function onContextMenuItemClicked(
        item: Record<string, string>,
        contextMenuItem: Record<string, string>,
        context: string,
    ) {
        setRightClickedItem(item);

        switch (contextMenuItem.name) {
            case "Edit":
                {
                    selectedWatchlist.current = item;
                    setShowWatchlistFormDialog(true);
                }
                break;
            case "View Details":
                {
                    switch (context) {
                        case "watchlist":
                            {
                                setShowWatchlistDetailsDialog(true);
                            }
                            break;
                        case "watchlistCoin":
                            {
                                setShowCoinDetailsDialog(true);
                            }
                            break;
                    }
                }
                break;
            case "Delete":
                {
                    deleteDialogType.current = context;
                    setShowDeleteDialog(true);
                }
                break;
            default:
                return;
        }
    }

    function onDeleteBtnClicked() {
        deleteWatchlistEntry();
    }

    async function deleteWatchlistEntry() {
        if (!rightClickedItem) return;

        try {
            setDeletingItem(true);

            switch (deleteDialogType.current) {
                case "watchlist":
                    {
                        await deleteWatchlist(rightClickedItem.id);
                    }
                    break;

                case "watchlistCoin":
                    {
                        await deleteWatchlistCoin(rightClickedItem.id);
                    }
                    break;
            }

            onDeleteDialogClose();
            setShowDeleteDialog(false);
        } catch (error) {
            console.error(handleError(error));
        } finally {
            setDeletingItem(false);
        }
    }

    return {
        fetchingWatchlists,
        watchlists,
        fetchingWatchlistCoins,
        watchlistCoins,
        onWatchlistClick,
        activeWatchlist,
        showWatchlistFormDialog,
        setShowWatchlistFormDialog,
        onWatchlistFormDialogClose,
        watchlistContextMenuList,
        onContextMenuItemClicked,
        showCoinSearchDialog,
        setShowCoinSearchDialog,
        onCoinSearchDialogClose,
        showDeleteDialog,
        setShowDeleteDialog,
        onDeleteBtnClicked,
        deletingItem,
        setDeletingItem,
        onDeleteDialogClose,
        fetchingMarketData,
        watchlistCoinContextMenuList,
        rightClickedItem,
        deleteDialogType,
        selectedWatchlist,
        showWatchlistDetailsDialog,
        setShowWatchlistDetailsDialog,
        showCoinDetailsDialog,
        setShowCoinDetailsDialog,
    };
}
