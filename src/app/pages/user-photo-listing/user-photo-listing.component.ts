import { Component, ChangeDetectionStrategy, Input, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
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
import { EntityListComponent } from '../../components/ui/lists/entity-list.component';
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';
import { UserLinkComponent } from '../../components/ui/text/links/user-link.component';
import { isPlatformBrowser } from '@angular/common';
import { getDefaultListWithData, ListWithData } from '../../api/list-with-data';
import { Photo } from '../../api/types/photos/photo';
import { InfiniteScrollerComponent } from '../../components/ui/infinite-scroller.component';
import { FormControl, FormGroup } from '@angular/forms';
import { ChangeSubject } from '../../helpers/change-subject';
import { PageTitleComponent } from '../../components/ui/text/page-title.component';
import { ContainerHeaderComponent } from '../../components/ui/container-header.component';

@Component({
    selector: 'app-user-photo-listing',
    imports: [
    ContainerComponent,
    ResponsiveGridComponent,
    EntityListComponent,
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

// This component has inputs because it's intended to also be usable as a component
// on the user info page for the photos preview.
export class UserPhotoListingComponent {
    @Input() isPreview: boolean = false;
    user: User = null!;

    filterForm = new FormGroup({
        photoCategory: new FormControl(PhotoCategoryRoute.ByUser)
    });

    currentList: ListWithData<Photo> = getDefaultListWithData();

    userLoadErrorMessage: string | undefined;
    photoLoadErrorMessage: string | undefined;
    isLoading: boolean = false;
    totalLoads: number = 0;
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
                    },
                    next: user => {
                        this.user = user;
                        this.initList();
                        this.cd.detectChanges();
                        
                        new ChangeSubject(() => this.filterForm.controls.photoCategory.valueChanges).asObservable().subscribe(_ => {
                            this.initList();
                        });
                    }
                });
            }
        });
    }

    initList() {
        this.currentList = getDefaultListWithData();
        this.loadNextPage();
        this.totalLoads = 1;
        this.cd.detectChanges();
    }

    loadNextPage() {
        if (!this.user) return;

        const category: PhotoCategoryRoute = this.filterForm.controls.photoCategory.getRawValue()!;

        // TODO consider whether 2 for previews is enough or not.
        // Depending on how wide the user's window is, the photos will automatically scale
        // in a way where 2 photos will cause the photo panel to be either longer or shorter than the level panel.
        let count: number = this.isPreview ? 2 : defaultPageSize;
        let skip: number = this.isPreview ? 0 : this.currentList.listInfo.nextPageIndex;
        this.isLoading = true;
        
        // TODO re-implement caching, but in ClientService instead to make it easier to manage + more effective
        this.client.getPhotosRelatedToUserUuid(this.user.userId, category, skip, count).subscribe({
            error: error => {
                const apiError: RefreshApiError | undefined = error.error?.error;
                this.photoLoadErrorMessage = apiError == null ? error.message : apiError.message;
                
                this.isLoading = false;
                this.cd.detectChanges();
            },
            next: photoPage => {
                this.currentList.data = this.currentList.data.concat(photoPage.data);
                this.currentList.listInfo = photoPage.listInfo;
                this.photoLoadErrorMessage = undefined;
                
                this.isLoading = false;
                this.cd.detectChanges();
            }
        });
    }
      
    removePhoto(id: number) {
        // Remove from current list by creating a new list, and then only copying the items
        // whose ID doesn't match the deleted one.
        let newCurrentList: Photo[] = [];

        for (let photo of this.currentList.data) {
        if (photo.photoId !== id) newCurrentList.push(photo);
        }

        this.currentList.data = newCurrentList;
        this.currentList.listInfo.totalItems--;
        this.currentList.listInfo.nextPageIndex--;
        this.cd.detectChanges();
    }

    protected readonly photoCategoryRoutes = PhotoCategoryRoute;
}
