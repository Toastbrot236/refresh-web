import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {PageTitleComponent} from "../../components/ui/text/page-title.component";
import {ClientService} from "../../api/client.service";
import {Photo} from "../../api/types/photos/photo";
import {ContainerComponent} from "../../components/ui/container.component";
import {InfiniteScrollerComponent} from "../../components/ui/infinite-scroller.component";
import {ResponsiveGridComponent} from "../../components/ui/responsive-grid.component";
import {PhotoComponent} from "../../components/items/photo.component";
import { getDefaultListWithData, ListWithData } from '../../api/list-with-data';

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
  protected photos: ListWithData<Photo> = getDefaultListWithData();

  isLoading: boolean = false;

  constructor(private client: ClientService, protected cd: ChangeDetectorRef) {

  }

  loadData(): void {
    this.isLoading = true;
    this.client.getPhotos(this.photos.listInfo.nextPageIndex).subscribe(list => {
      this.isLoading = false;

      this.photos.data = this.photos.data.concat(list.data);
      this.photos.listInfo = list.listInfo;
      this.cd.detectChanges();
    });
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
}
