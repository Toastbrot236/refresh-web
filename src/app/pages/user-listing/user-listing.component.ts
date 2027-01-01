import {Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef} from '@angular/core';
import {UserCategory} from "../../api/types/categories/user-category";
import {ClientService, defaultPageSize} from "../../api/client.service";
import {ActivatedRoute, Params} from "@angular/router";
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ResponsiveGridComponent} from "../../components/ui/responsive-grid.component";
import {User} from "../../api/types/users/user";
import {UserPreviewComponent} from "../../components/items/user-preview.component";
import {ContainerComponent} from "../../components/ui/container.component";

import {defaultListInfo, RefreshApiListInfo} from "../../api/refresh-api-list-info";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import {EmbedService} from "../../services/embed.service";
import { defaultListWithData, ListWithData } from '../../api/list-with-data';

@Component({
    selector: 'app-user-listing',
    imports: [
    PageTitleComponent,
    ResponsiveGridComponent,
    UserPreviewComponent,
    ContainerComponent,
    InfiniteScrollerComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './user-listing.component.html'
})
export class UserListingComponent implements OnInit, Scrollable<User> {
  category: UserCategory | null | undefined = undefined;
  scrolledList: ListWithData<User> = defaultListWithData;

  isLoading: boolean = false;
  private queryParams: Params = {};

  constructor(private client: ClientService, private embed: EmbedService, private route: ActivatedRoute, protected cd: ChangeDetectorRef) {
    // Start requesting category information immediately.
    this.client.getUserCategories().subscribe();
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const route: string | null = params.get('category');

      if(route == null) {
        this.category = null;
        return;
      }

      this.route.queryParams.subscribe((params: Params) => {
        this.queryParams = params;
        this.setCategoryByRoute(route);
      });
    })
  }

  setCategoryByRoute(route: string) {
    // clear out any bad state left by previous pages
    this.reset();

    this.client.getUserCategories().subscribe(list => {
      for (let category of list.data) {
        if (category.apiRoute != route) continue;

        this.category = category;
      }

      // if we're still here without a category, set as null (marker for not found)
      if(this.category === undefined)
        this.category = null;

      if(this.category) {
        this.loadData();
        this.embed.embedUserCategory(this.category)
      } else {
        console.warn("No category found for route " + route)
      }
    });
  }

  loadData(): void {
    if(!this.category) return;

    this.isLoading = true;
    this.client.getUsersInCategory(this.category.apiRoute, this.scrolledList.listInfo.nextPageIndex, defaultPageSize, this.queryParams).subscribe(list => {
      this.isLoading = false;

      this.scrolledList.data = this.scrolledList.data.concat(list.data);
      this.scrolledList.listInfo = list.listInfo;
      this.cd.detectChanges();
    });
  }

  reset(): void {
    this.scrolledList = defaultListWithData;
    this.isLoading = false;
  }
}
