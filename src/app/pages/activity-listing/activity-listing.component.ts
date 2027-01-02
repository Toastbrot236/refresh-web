import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ActivityPage} from "../../api/types/activity/activity-page";
import {ClientService} from "../../api/client.service";
import {EventPageComponent} from "../../components/items/event-page.component";
import { DatePipe } from "@angular/common";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import {DividerComponent} from "../../components/ui/divider.component";
import {ContainerTitleComponent} from "../../components/ui/text/container-title.component";
import { getDefaultListWithData, ListWithData } from '../../api/list-with-data';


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
export class ActivityListingComponent {
    pages: ListWithData<ActivityPage> = getDefaultListWithData();

    constructor(private client: ClientService, protected cd: ChangeDetectorRef) {
      this.loadData();
    }

    isLoading: boolean = false;

    pagesCount: number = 0;
    pageSize: number = 20;

    loadData(): void {
      this.isLoading = true;
      this.client.getActivityPage(this.pages.listInfo.nextPageIndex, this.pageSize).subscribe(page => {
        this.isLoading = false;

        this.pages.listInfo = {
            nextPageIndex: (this.pagesCount * this.pageSize) + page.events.length + 1,
            totalItems: -1
        };

        this.pages.data.push(page);
        this.pagesCount++;
        this.cd.detectChanges();
      });
    }
}
