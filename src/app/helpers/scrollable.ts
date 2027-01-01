import { ListWithData } from "../api/list-with-data";

export interface Scrollable<TData> {
    isLoading: boolean;
    scrolledList: ListWithData<TData>;
    loadData(): void;
}
