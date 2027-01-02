import { Component, ChangeDetectionStrategy, Input, Inject, PLATFORM_ID, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { ClientService, defaultPageSize } from '../../api/client.service';
import { ActivatedRoute } from '@angular/router';
import { ContainerComponent } from '../../components/ui/container.component';
import { ResponsiveGridComponent } from '../../components/ui/responsive-grid.component';
import { BannerService } from '../../banners/banner.service';
import { RefreshApiError } from '../../api/refresh-api-error';
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';
import { isPlatformBrowser } from '@angular/common';
import { ListWithData } from '../../api/list-with-data';
import { getDefaultListInfo } from '../../api/refresh-api-list-info';
import { Level } from '../../api/types/levels/level';
import { Score } from '../../api/types/levels/score';
import { ScorePreviewComponent } from '../../components/items/score-preview.component';
import { SlugPipe } from '../../pipes/slug.pipe';
import { ScoreTypePipe } from '../../pipes/score-type.pipe';
import { LevelLinkComponent } from '../../components/ui/text/links/level-link.component';
import { InfiniteScrollerComponent } from '../../components/ui/infinite-scroller.component';
import { FormControl, FormGroup } from '@angular/forms';
import { PageTitleComponent } from '../../components/ui/text/page-title.component';
import { ContainerHeaderComponent } from '../../components/ui/container-header.component';
import { PluralPipe } from '../../pipes/plural.pipe';

@Component({
    selector: 'app-level-leaderboard',
    imports: [
    ContainerComponent,
    ResponsiveGridComponent,
    DropdownRadioButtonComponent,
    ScorePreviewComponent,
    LevelLinkComponent,
    InfiniteScrollerComponent,
    PageTitleComponent,
    ContainerHeaderComponent,
    PluralPipe,
],
    providers: [
        SlugPipe,
        ScoreTypePipe,
        PluralPipe,
    ],
    templateUrl: './level-leaderboard.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})

export class LevelLeaderboardComponent {
    level: Level = null!;

    filterForm = new FormGroup({
        scoreType: new FormControl(1)
    });

    scores: ListWithData<Score> = {
        data: [],
        listInfo: getDefaultListInfo(),
    };
    currentScoreType: number = 1; // avoid double requests

    levelLoadErrorMessage: string | undefined;
    isLoading: boolean = false;
    resetListScroller = new EventEmitter;

    protected readonly isBrowser: boolean;

    constructor(protected client: ClientService,
        protected banner: BannerService, protected route: ActivatedRoute, @Inject(PLATFORM_ID) platformId: Object,
        protected slug: SlugPipe, protected scoreTypePipe: ScoreTypePipe, protected cd: ChangeDetectorRef
    ) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            const levelId: number = +params['id'];

            // TODO levels aren't cached yet, so this will lead to double requests on previews. Cache levels in ClientService to avoid that.
            this.client.getLevelById(levelId).subscribe({
                error: error => {
                    const apiError: RefreshApiError | undefined = error.error?.error;
                    this.levelLoadErrorMessage = apiError == null ? error.message : apiError.message;
                    this.cd.detectChanges();
                },
                next: level => {
                    this.level = level;
                    this.cd.detectChanges();

                    this.filterForm.controls.scoreType.valueChanges.subscribe(value => {
                        // TODO find proper fix for duplicate emits
                        if (value !== null && value !== this.currentScoreType) {
                            console.log("score type '" + value + "'")
                            this.currentScoreType = value;
                            this.reset();

                            this.cd.detectChanges();
                        }
                    });
                }
            });
        });
    }
    
    removeScore(uuid: string) {
        // Remove from current list by creating a new list, and then only copying the items
        // whose ID doesn't match the deleted one.
        let newCurrentList: Score[] = [];
        for (let score of this.scores.data) {
            if (score.scoreId !== uuid) newCurrentList.push(score);
        }

        this.scores.data = newCurrentList;
        this.scores.listInfo.totalItems--;
        this.scores.listInfo.nextPageIndex--;
        this.cd.detectChanges();
    }

    getApiCallObservable() {
        if (!this.level) return undefined;

        return this.client.getScoresForLevel(
            this.level.levelId, this.currentScoreType, this.scores.listInfo.nextPageIndex, defaultPageSize);
    }

    reset() {
        this.resetListScroller.emit();
        this.cd.detectChanges();
    }
}
