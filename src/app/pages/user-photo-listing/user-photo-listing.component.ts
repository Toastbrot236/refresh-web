import { Component, ChangeDetectionStrategy, Input, Inject, PLATFORM_ID, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { User } from '../../api/types/users/user';
import { ClientService, defaultPageSize } from '../../api/client.service';
import { PhotoCategoryPipe } from '../../pipes/photo-category.pipe';
import { ActivatedRoute } from '@angular/router';
import { PhotoComponent } from '../../components/items/photo.component';
import { PhotoCategoryRoute } from '../../api/types/photos/photo-category-route';
import { ContainerComponent } from '../../components/ui/container.component';
import { ResponsiveGridComponent } from '../../components/ui/responsive-grid.component';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';
import { UserLinkComponent } from '../../components/ui/text/links/user-link.component';
import { isPlatformBrowser } from '@angular/common';
import { ListWithData } from '../../api/list-with-data';
import { Photo } from '../../api/types/photos/photo';
import { defaultListInfo } from '../../api/refresh-api-list-info';
import { InfiniteScrollerComponent } from '../../components/ui/infinite-scroller.component';
import { FormControl, FormGroup } from '@angular/forms';
import { PageTitleComponent } from '../../components/ui/text/page-title.component';
import { ContainerHeaderComponent } from '../../components/ui/container-header.component';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-user-photo-listing',
    imports: [
    ContainerComponent,
    ResponsiveGridComponent,
    DropdownRadioButtonComponent,
    UserLinkComponent,
    PhotoComponent,
    InfiniteScrollerComponent,
    PageTitleComponent,
    ContainerHeaderComponent
],
    templateUrl: './user-photo-listing.component.html',
    providers: [
        PhotoCategoryPipe
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})

export class UserPhotoListingComponent {
    user: User = null!;

    filterForm = new FormGroup({
        photoCategory: new FormControl(PhotoCategoryRoute.ByUser)
    });

    photos: ListWithData<Photo> = {
        data: [],
        listInfo: defaultListInfo,
    };
    currentCategory: PhotoCategoryRoute | undefined; // avoid double requests

    apiDownloadCall: Observable<ListWithData<Photo>> | undefined = this.getApiCallObservable();

    userLoadErrorMessage: string | undefined;
    isLoading: boolean = false;
    resetListScroller = new EventEmitter;

    protected readonly isBrowser: boolean;

    constructor(protected client: ClientService, protected categoryPipe: PhotoCategoryPipe,
        protected banner: BannerService, protected route: ActivatedRoute, @Inject(PLATFORM_ID) platformId: Object,
        protected cd: ChangeDetectorRef
    ) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            const username: string | undefined = params['username'];
            const uuid: string | undefined = params['uuid'];

            if (username || uuid) {
                this.client.getUserByEitherLookup(username, uuid).subscribe({
                    error: error => {
                        const apiError: RefreshApiError | undefined = error.error?.error;
                        this.userLoadErrorMessage = apiError == null ? error.message : apiError.message;
                        this.cd.detectChanges();
                    },
                    next: user => {
                        this.user = user;
                        this.cd.detectChanges();
                        
                        this.filterForm.controls.photoCategory.valueChanges.subscribe(value => {
                            // TODO find proper fix for duplicate emits
                            if (value !== null && value !== this.currentCategory) {
                                this.currentCategory = value;
                                this.reset();
                            }
                        });
                    }
                });
            }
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

    getApiCallObservable() {
        if (!this.user) return undefined;

        return this.client.getPhotosRelatedToUserUuid(this.user.userId,
            this.filterForm.controls.photoCategory.getRawValue()!, this.photos.listInfo.nextPageIndex, defaultPageSize);
    }

    reset() {
        this.resetListScroller.emit();
        this.cd.detectChanges();
    }

    protected readonly photoCategoryRoutes = PhotoCategoryRoute;
}
