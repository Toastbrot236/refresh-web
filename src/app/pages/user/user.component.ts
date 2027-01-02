import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import {User} from "../../api/types/users/user";
import {ClientService} from "../../api/client.service";
import { ActivatedRoute } from "@angular/router";
import {DefaultPipe} from "../../pipes/default.pipe";
import { AsyncPipe } from "@angular/common";
import {UserAvatarComponent} from "../../components/ui/photos/user-avatar.component";
import {DateComponent} from "../../components/ui/info/date.component";
import {FancyHeaderComponent} from "../../components/ui/layouts/fancy-header.component";
import {LayoutService} from "../../services/layout.service";
import {UserStatusComponent} from "../../components/ui/info/user-status.component";
import {UserStatisticsComponent} from "../../components/items/user-statistics.component";
import { UserRelations } from '../../api/types/users/user-relations';
import { FancyHeaderUserButtonsComponent } from "../../components/ui/layouts/fancy-header-user-buttons.component";
import { ExtendedUser } from '../../api/types/users/extended-user';
import { AuthenticationService } from '../../api/authentication.service';
import { TwoPaneLayoutComponent } from "../../components/ui/layouts/two-pane-layout.component";
import { ContainerComponent } from "../../components/ui/container.component";
import { BannerService } from '../../banners/banner.service';
import { UserRoleComponent } from "../../components/ui/info/user-role.component";
import { PhotoCategoryPipe } from '../../pipes/photo-category.pipe';
import { UserLevelListingComponent } from '../user-level-listing/user-level-listing.component';
import { UserPhotoListingComponent } from '../user-photo-listing/user-photo-listing.component';
import { FormControl, FormGroup } from '@angular/forms';
import { LevelCategoryRoute } from '../../api/types/levels/level-category-route';
import { PhotoCategoryRoute } from '../../api/types/photos/photo-category-route';
import { defaultListWithData, ListWithData } from '../../api/list-with-data';
import { Level } from '../../api/types/levels/level';
import { Photo } from '../../api/types/photos/photo';
import { RefreshApiError } from '../../api/refresh-api-error';
import { PreviewPanelComponent } from '../../components/ui/preview-panel.component';
import { DropdownRadioButtonComponent } from '../../components/ui/form/dropdown-radio-button-group.component';
import { LevelCategoryPipe } from '../../pipes/level-category.pipe';
import { DarkContainerComponent } from '../../components/ui/dark-container.component';
import { LevelPreviewComponent } from '../../components/items/level-preview.component';
import {PhotoComponent} from "../../components/items/photo.component";

@Component({
    selector: 'app-user',
    imports: [
    DefaultPipe,
    UserAvatarComponent,
    DateComponent,
    FancyHeaderComponent,
    AsyncPipe,
    UserStatusComponent,
    UserStatisticsComponent,
    FancyHeaderUserButtonsComponent,
    TwoPaneLayoutComponent,
    ContainerComponent,
    UserRoleComponent,
    PhotoComponent,
    PreviewPanelComponent,
    DropdownRadioButtonComponent,
    DarkContainerComponent,
    LevelPreviewComponent
],
    providers: [
      LevelCategoryPipe,
      PhotoCategoryPipe,
    ],
    templateUrl: './user.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class UserComponent {
  user: User | undefined | null;
  relations: UserRelations | undefined;
  protected ownUser: ExtendedUser | undefined;
  protected isMobile: boolean = false;

  levels: ListWithData<Level> = defaultListWithData;
  photos: ListWithData<Photo> = defaultListWithData;

  form = new FormGroup({
    levelCategory: new FormControl(LevelCategoryRoute.ByUser),
    photoCategory: new FormControl(PhotoCategoryRoute.ByUser),
  });

  currentLevelRoute: LevelCategoryRoute = LevelCategoryRoute.ByUser;
  currentPhotoRoute: PhotoCategoryRoute = PhotoCategoryRoute.ByUser;

  levelLoadErrorMessage: string | undefined;
  photoLoadErrorMessage: string | undefined;

  constructor(private auth: AuthenticationService, protected client: ClientService, protected route: ActivatedRoute, protected layout: LayoutService,
    protected banner: BannerService, protected cd: ChangeDetectorRef, protected levelCategoryPipe: LevelCategoryPipe, protected photoCategoryPipe: PhotoCategoryPipe,
  ) {
    this.layout.isMobile.subscribe(v => this.isMobile = v);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const username: string | undefined = params['username'];
      const uuid: string | undefined = params['uuid'];

      // TODO handle error by showing error message on page
      this.client.getUserByEitherLookup(username, uuid).subscribe(user => {
        this.user = user;
        this.relations = user.ownRelations;
        this.cd.detectChanges();

        this.loadLevels();
        this.loadPhotos();

        this.form.controls.levelCategory.valueChanges.subscribe(value => {
          if (value !== null && value !== this.currentLevelRoute) {
            this.currentLevelRoute = value;
            this.loadLevels();
          }
        });

        this.form.controls.photoCategory.valueChanges.subscribe(value => {
          if (value !== null && value !== this.currentPhotoRoute) {
            this.currentPhotoRoute = value;
            this.loadPhotos();
          }
        });
      });

      this.auth.user.subscribe(ownUser => {
        if (ownUser && this.ownUser == null) {
          this.ownUser = ownUser;
          this.cd.detectChanges();
        }
      });
    });
  }

  loadLevels() {
    if (!this.user) return;
    const category: LevelCategoryRoute = this.form.controls.levelCategory.getRawValue()!;
    this.levels = defaultListWithData;

    this.client.getLevelsInCategory(category, 0, 5, {u: this.user.username}).subscribe({
      error: error => {
          const apiError: RefreshApiError | undefined = error.error?.error;
          this.levelLoadErrorMessage = apiError == null ? error.message : apiError.message;
          
          this.cd.detectChanges();
      },
      next: response => {
          this.levels = response;
          this.levelLoadErrorMessage = undefined;

          this.cd.detectChanges();
      }
    });
  }

  loadPhotos() {
    if (!this.user) return;
    const category: PhotoCategoryRoute = this.form.controls.photoCategory.getRawValue()!;
    this.photos = defaultListWithData;

    // TODO consider whether 2 for previews is enough or not.
    // Depending on how wide the user's window is, the photos will automatically scale
    // in a way where 2 photos will cause the photo panel to be either longer or shorter than the level panel.
    this.client.getPhotosRelatedToUserUuid(this.user.userId, category, 0, 2).subscribe({
      error: error => {
          const apiError: RefreshApiError | undefined = error.error?.error;
          this.photoLoadErrorMessage = apiError == null ? error.message : apiError.message;
          
          this.cd.detectChanges();
      },
      next: response => {
          this.photos = response;
          this.photoLoadErrorMessage = undefined;

          this.cd.detectChanges();
      }
    });
  }

  removePhoto(id: number) {
    let newArray: Photo[] = [];

    for (let photo of this.photos.data) {
      if (photo.photoId !== id) newArray.push(photo);
    }

    this.photos.data = newArray;
    this.photos.listInfo.totalItems--;
    this.photos.listInfo.nextPageIndex--;
    this.cd.detectChanges();
  }

  protected readonly levelCategoryRoutes = LevelCategoryRoute;
  protected readonly photoCategoryRoutes = PhotoCategoryRoute;
}
