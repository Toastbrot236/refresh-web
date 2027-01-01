import {defaultListInfo, RefreshApiListInfo} from "./refresh-api-list-info";

export interface ListWithData<TData> {
    data: TData[];
    listInfo: RefreshApiListInfo;
}

export const defaultListWithData: ListWithData<any> = {
    data: [],
    listInfo: defaultListInfo,
}