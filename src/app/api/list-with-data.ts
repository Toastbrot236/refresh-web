import {getDefaultListInfo, RefreshApiListInfo} from "./refresh-api-list-info";

export interface ListWithData<TData> {
    data: TData[];
    listInfo: RefreshApiListInfo;
}

export function getDefaultListWithData() {
    return {
        data: [],
        listInfo: getDefaultListInfo(),
    }
}