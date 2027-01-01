import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  Input, isDevMode,
  Output,
  PLATFORM_ID,
  ChangeDetectionStrategy
} from '@angular/core';
import { isPlatformBrowser } from "@angular/common";
import {defaultPageSize} from "../../api/client.service";
import {RefreshApiListInfo} from "../../api/refresh-api-list-info";
import { ListWithData } from '../../api/list-with-data';

const debug: boolean = isDevMode() && false;

@Component({
    selector: 'app-infinite-scroller',
    imports: [],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
    @if (debug) {
      <div>
        <p>next page index: {{this.nextPageIndex}}</p>
        <p>total items: {{this.totalItems}}</p>
        <p>downloaded items: {{this.items.length}}</p>
        <p>loading: {{this.isLoading}}</p>
      </div>
    }
    `
})
export class InfiniteScrollerComponent implements AfterViewInit {
  protected readonly isBrowser: boolean;

  constructor(private element: ElementRef, @Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  @Input() root!: HTMLElement;
  @Output() loadData = new EventEmitter;

  @Input() pageSize: number = defaultPageSize;
  @Input({required: true}) isLoading: boolean = false;

  nextPageIndex: number = this.pageSize + 1;
  totalItems: number = 0;
  items: any[] = [];

  @Input({required: true}) set list(list: ListWithData<any>) {
    if(!list) return;

    this.nextPageIndex = list.listInfo.nextPageIndex;
    this.totalItems = list.listInfo.totalItems;
    this.items = list.data;
  }

  triggerLoad(): void {
    if(this.isLoading) return;

    // Got at least one item but nextPageIndex isn't set? Assume there are no more pages.
    if(this.items.length > 0 && this.nextPageIndex < 1) return;

    // totalItems is set but we have as many items as totalItems? Assume we got all pages.
    if(this.totalItems >= 0 && this.items.length >= this.totalItems) return;

    this.loadData.emit(); // tell the parent to load more data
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
  }

  protected readonly debug: boolean = debug;
}
