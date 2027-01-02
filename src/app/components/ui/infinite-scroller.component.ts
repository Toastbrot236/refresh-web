import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  Input, isDevMode,
  Output,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { isPlatformBrowser } from "@angular/common";
import {defaultPageSize} from "../../api/client.service";
import { defaultListWithData, ListWithData } from '../../api/list-with-data';
import { Observable } from 'rxjs';
import { RefreshApiError } from '../../api/refresh-api-error';
import { ButtonComponent } from './form/button.component';
import { faRefresh } from '@fortawesome/free-solid-svg-icons';
import { getDefaultListInfo } from '../../api/refresh-api-list-info';

const debug: boolean = isDevMode() && false;

@Component({
    selector: 'app-infinite-scroller',
    imports: [ButtonComponent],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
      @if (isLoading) {
        <p class="text-gentle">{{ downloadingMessage }}</p>
      }
      @else if (endReached) {
        <p class="text-gentle mt-6 ml-8">{{ endReachedMessage }}</p>
      }
      @else if (downloadErrorMessage) {
        <div>
          <p class="text-emphasized-primary">{{downloadErrorTitle}}: {{ downloadErrorMessage }}</p>
          <app-button text="Retry" [icon]="faRefresh" color="bg-primary" (click)="retryLoadFromError()" />
        </div>
      }

      @if (debug) {
        <div>
          <p>next page index: {{this.list.listInfo.nextPageIndex}}</p>
          <p>total items: {{this.list.listInfo.totalItems}}</p>
          <p>downloaded items: {{this.list.data.length}}</p>
          <p>loading: {{this.isLoading}}</p>
        </div>
      }
    `
})
export class InfiniteScrollerComponent<TData> implements AfterViewInit {
  protected readonly isBrowser: boolean;

  constructor(private element: ElementRef, @Inject(PLATFORM_ID) platformId: Object, private cd: ChangeDetectorRef) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  @Input() root!: HTMLElement;
  @Output() onLoadData = new EventEmitter;

  // These two are triggered accordingly if apiDownloadCall is passed via inputs.
  @Output() onDownloadSuccess = new EventEmitter;
  @Output() onDownloadError = new EventEmitter<string>; // pass error message

  @Input() pageSize: number = defaultPageSize;
  @Input() isLoading: boolean = false;

  @Input() reset = new EventEmitter;
  endReached: boolean = false;
  
  // Allow pages to override these if wanted, use generic fallback messages
  @Input() downloadingMessage: string = "Downloading data... please wait.";
  @Input() downloadErrorTitle: string = "Failed to download data!";
  @Input() endReachedMessage: string = "This is the end of the list!";

  // If not null, show this and retry button, and assume we've hit an error
  downloadErrorMessage: string | undefined;

  @Input({required: true}) list: ListWithData<TData> = null!;

  @Input() apiDownloadCall: Observable<ListWithData<TData>> | undefined;
  @Input() parentCD: ChangeDetectorRef | undefined;

  retryLoadFromError(): void {
    if(this.isLoading) return;

    this.downloadErrorMessage = undefined;
    this.triggerLoad();
  }

  triggerLoad(): void {
    console.log("triggerLoad() isLoading " + this.isLoading + " endReached " + this.endReached + " total " + this.list.listInfo.totalItems + " count " + this.list.data.length);
    if(this.isLoading) return;
    if(this.endReached) return;
    if(this.list.listInfo.totalItems >= 0 && this.list.data.length >= this.list.listInfo.totalItems) return;

    // Only continue automatic downloads once the user clicks Retry
    if(this.downloadErrorMessage) return;

    this.isLoading = true;
    this.cd.detectChanges();
    this.onLoadData.emit(); // inform parent we're downloading data

    // Handle downloads ourselves if wanted (optional until activity responses start including listInfo objects,
    // as Refresh uses DatabaseLists internally before serializing the response)
    if (this.apiDownloadCall) {
      this.apiDownloadCall.subscribe({
        error: error => {
          const apiError: RefreshApiError | undefined = error.error?.error;
          this.downloadErrorMessage = apiError == null ? error.message : apiError.message;
          this.onDownloadError.emit(this.downloadErrorMessage);
          
          this.isLoading = false;
          this.cd.detectChanges();
        },
        next: response => {
          this.list.data = this.list.data.concat(response.data);
          this.list.listInfo.totalItems = response.listInfo.totalItems;
          this.list.listInfo.nextPageIndex = response.listInfo.nextPageIndex;
          this.onDownloadSuccess.emit();

          // If the response's nextPageIndex wasn't set, or we now have as many downloaded items as totalItems
          // (because we assume totalItems to always be set in responses), then assume we've downloaded all items.
          this.endReached = response.listInfo.nextPageIndex <= 0 || this.list.data.length >= this.list.listInfo.totalItems;
          this.isLoading = false;
          this.cd.detectChanges();
          this.parentCD?.detectChanges(); // incase list changed
        }
      });
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return; // Don't allow SSR to subscribe to infinite scrollers

    const element: HTMLElement = this.element.nativeElement;
    const config: IntersectionObserverInit = {
      root: this.root,
      rootMargin: "0px",
      threshold: 0.5,
    };

    const observer: IntersectionObserver = new IntersectionObserver((entries: IntersectionObserverEntry[]) => {
      if(entries.length < 1 || !entries[0].isIntersecting) return;
      this.triggerLoad();
    }, config)

    observer.observe(element);

    // Allow parent to reset our state
    this.reset.subscribe(_ => {

      console.log("reset received");
      console.log("parentCD: " + this.parentCD);

      // Can't just use defaultListWithData here, since we wan't to change the attributes of our given object,
      // to make our changes visible to the parent component too.
      this.list.data = [];
      this.list.listInfo = getDefaultListInfo();
      this.endReached = false;

      this.triggerLoad();

      this.cd.detectChanges();
      this.parentCD?.detectChanges();
    });

    this.triggerLoad();
  }

  protected readonly debug: boolean = debug;
  protected readonly faRefresh = faRefresh;
}
