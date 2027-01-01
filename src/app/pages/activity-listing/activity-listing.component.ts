import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import { Scrollable } from '../../helpers/scrollable';
import {defaultListInfo, RefreshApiListInfo} from '../../api/refresh-api-list-info';
import {ActivityPage} from "../../api/types/activity/activity-page";
import {ClientService} from "../../api/client.service";
import {EventPageComponent} from "../../components/items/event-page.component";
import { DatePipe } from "@angular/common";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import {DividerComponent} from "../../components/ui/divider.component";
import {ContainerTitleComponent} from "../../components/ui/text/container-title.component";
import { defaultListWithData, ListWithData } from '../../api/list-with-data';


@Component({
    selector: 'app-activity-listing',
    imports: [
    PageTitleComponent,
    EventPageComponent,
    InfiniteScrollerComponent,
    DividerComponent,
    ContainerTitleComponent,
    DatePipe
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './activity-listing.component.html'
})
export class ActivityListingComponent<ActivityPage> {
    scrolledList: ListWithData<ActivityPage> = defaultListWithData;

    constructor(private client: ClientService, protected cd: ChangeDetectorRef) {
      this.onLoadData();
    }

    isLoading: boolean = false;
    listInfo: RefreshApiListInfo = defaultListInfo;

    pagesCount: number = 0;
    pageSize: number = 20;

    onLoadData(): void {
      this.isLoading = true;
      this.client.getActivityPage(this.listInfo.nextPageIndex, this.pageSize).subscribe(page => {
        this.isLoading = false;

        this.listInfo = {
            nextPageIndex: (this.pagesCount * this.pageSize) + page.events.length + 1,
            totalItems: -1 // TODO include totalItems in activity responses
        };

        this.scrolledList.data.push(page);
        this.pagesCount++;
        this.cd.detectChanges();
      });
    }
}
