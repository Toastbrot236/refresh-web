import { Component, ChangeDetectionStrategy, ChangeDetectorRef, EventEmitter } from '@angular/core';
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ClientService, defaultPageSize} from "../../api/client.service";
import {Photo} from "../../api/types/photos/photo";
import {ContainerComponent} from "../../components/ui/container.component";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import {ResponsiveGridComponent} from "../../components/ui/responsive-grid.component";
import {PhotoComponent} from "../../components/items/photo.component";
import { defaultListWithData, ListWithData } from '../../api/list-with-data';
import { Observable } from 'rxjs';
@Component({
    selector: 'app-photo-listing',
    imports: [
    PageTitleComponent,
    ContainerComponent,
    InfiniteScrollerComponent,
    ResponsiveGridComponent,
    PhotoComponent
],
    templateUrl: './photo-listing.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class PhotoListingComponent {
  protected photos: ListWithData<Photo> = defaultListWithData;

  isLoading: boolean = true;
  resetListScroller = new EventEmitter;

  apiDownloadCall: Observable<ListWithData<Photo>> = this.client.getPhotos(this.photos.listInfo.nextPageIndex, defaultPageSize);

  constructor(private client: ClientService, protected cd: ChangeDetectorRef) {

  }
      
  removePhoto(id: number) {
    // Remove from current list by creating a new list, and then only copying the items
    // whose ID doesn't match the deleted one.
    let newCurrentList: Photo[] = [];

    for (let photo of this.photos.data) {
      if (photo.photoId !== id) newCurrentList.push(photo);
    }

    this.photos.data = newCurrentList;
    this.photos.listInfo.totalItems--;
    this.photos.listInfo.nextPageIndex--;
    this.cd.detectChanges();
  }

  reset(): void {
    this.resetListScroller.emit();
    this.cd.detectChanges();
  }
}
