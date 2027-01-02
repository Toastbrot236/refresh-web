import { Component, ChangeDetectionStrategy, Input, Inject, PLATFORM_ID, signal, ChangeDetectorRef, EventEmitter } from '@angular/core';
import { User } from '../../api/types/users/user';
import { ClientService, defaultPageSize } from '../../api/client.service';
import { ActivatedRoute } from '@angular/router';
import { ContainerComponent } from '../../components/ui/container.component';
import { ResponsiveGridComponent } from '../../components/ui/responsive-grid.component';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';
import { UserLinkComponent } from '../../components/ui/text/links/user-link.component';
import { isPlatformBrowser } from '@angular/common';
import { defaultListWithData, ListWithData } from '../../api/list-with-data';
import { LevelCategoryRoute } from '../../api/types/levels/level-category-route';
import { LevelPreviewComponent } from '../../components/items/level-preview.component';
import { Level } from '../../api/types/levels/level';
import { InfiniteScrollerComponent } from '../../components/ui/infinite-scroller.component';
import { LevelCategoryPipe } from '../../pipes/level-category.pipe';
import { FormControl, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { PageTitleComponent } from '../../components/ui/text/page-title.component';
import { ContainerHeaderComponent } from '../../components/ui/container-header.component';

@Component({
    selector: 'app-user-level-listing',
    imports: [
    ContainerComponent,
    ResponsiveGridComponent,
    DropdownRadioButtonComponent,
    UserLinkComponent,
    LevelPreviewComponent,
    InfiniteScrollerComponent,
    PageTitleComponent,
    ContainerHeaderComponent
],
    templateUrl: './user-level-listing.component.html',
    providers: [
        LevelCategoryPipe
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})

export class UserLevelListingComponent {
    user: User = null!;

    filterForm = new FormGroup({
        levelCategory: new FormControl(LevelCategoryRoute.ByUser)
    });

    levels: ListWithData<Level> = defaultListWithData;
    currentCategory: LevelCategoryRoute | undefined; // avoid double requests

    apiDownloadCall: Observable<ListWithData<Level>> | undefined = this.getApiCallObservable();

    errorMessage: string | undefined;
    isLoading: boolean = false;
    resetListScroller = new EventEmitter;

    protected readonly isBrowser: boolean;

    constructor(protected client: ClientService, protected categoryPipe: LevelCategoryPipe,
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
                        this.errorMessage = apiError == null ? error.message : apiError.message;
                        this.cd.detectChanges();
                    },
                    next: user => {
                        this.user = user;
                        this.cd.detectChanges();

                        this.filterForm.controls.levelCategory.valueChanges.subscribe(value => {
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

    getApiCallObservable() {
        if (!this.user) return undefined;

        return this.client.getLevelsInCategory(this.filterForm.controls.levelCategory.getRawValue()!,
            this.levels.listInfo.nextPageIndex, defaultPageSize, {u: this.user.username});
    }

    reset() {
        this.resetListScroller.emit();
    }

    protected readonly levelCategoryRoutes = LevelCategoryRoute;
}
