import {Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, EventEmitter} from '@angular/core';
import {LevelCategory} from "../../api/types/categories/level-category";
import {ClientService, defaultPageSize} from "../../api/client.service";
import {ActivatedRoute, Params} from "@angular/router";
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ResponsiveGridComponent} from "../../components/ui/responsive-grid.component";
import {Level} from "../../api/types/levels/level";
import {LevelPreviewComponent} from "../../components/items/level-preview.component";
import {ContainerComponent} from "../../components/ui/container.component";
import { defaultListWithData, ListWithData } from '../../api/list-with-data';
import { Observable } from 'rxjs';
import {defaultListInfo, RefreshApiListInfo} from "../../api/refresh-api-list-info";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import {EmbedService} from "../../services/embed.service";

@Component({
    selector: 'app-level-listing',
    imports: [
    PageTitleComponent,
    ResponsiveGridComponent,
    LevelPreviewComponent,
    ContainerComponent,
    InfiniteScrollerComponent
],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './level-listing.component.html'
})
export class LevelListingComponent implements OnInit {
  category: LevelCategory | null | undefined = undefined;
  levels: ListWithData<Level> = defaultListWithData;
  isLoading: boolean = true;
  resetListScroller = new EventEmitter;

  private queryParams: Params = {};

  apiDownloadCall: Observable<ListWithData<Level>> | undefined = this.category ? this.client.getLevelsInCategory(
    this.category.apiRoute, this.levels.listInfo.nextPageIndex, defaultPageSize, this.queryParams) : undefined;

  constructor(private client: ClientService, private embed: EmbedService, private route: ActivatedRoute,
    protected cd: ChangeDetectorRef
  ) {
    // Start requesting category information immediately.
    this.client.getLevelCategories().subscribe();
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

      this.cd.detectChanges();
    })
  }

  setCategoryByRoute(route: string) {
    // clear out any bad state left by previous pages
    this.isLoading = true;
    this.reset();

    this.client.getLevelCategories().subscribe(list => {
      for (let category of list.data) {
        if (category.apiRoute != route) continue;

        this.category = category;
      }

      // if we're still here without a category, set as null (marker for not found)
      if(this.category === undefined)
        this.category = null;

      if(this.category) {
        this.embed.embedLevelCategory(this.category);
        this.isLoading = false;

        this.reset();
        this.cd.detectChanges(); // Now get scroller to load
      } else {
        console.warn("No category found for route " + route)
      }
    });
  }

  getApiCallObservable() {
    if (!this.category) return undefined;

    return this.client.getLevelsInCategory(
      this.category.apiRoute, this.levels.listInfo.nextPageIndex, defaultPageSize, this.queryParams);
  }

  reset(): void {
    this.resetListScroller.emit();
    this.cd.detectChanges();
  }
}
