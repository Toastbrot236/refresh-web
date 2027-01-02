export interface RefreshApiListInfo {
    nextPageIndex: number;
    totalItems: number;
}

export function getDefaultListInfo(): RefreshApiListInfo {
    return {
        nextPageIndex: 0,
        totalItems: -1,
    };
}
