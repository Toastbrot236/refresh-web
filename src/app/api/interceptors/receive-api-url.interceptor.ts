import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse} from '@angular/common/http';
import {map, Observable} from "rxjs";
import { overwriteRefreshUrl, RefreshBaseUrl } from '../../helpers/data-fetching';

export class ReceiveApiUrlInterceptor implements HttpInterceptor {
    constructor(private element: ElementRef, @Inject(PLATFORM_ID) platformId: Object) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        if (RefreshBaseUrl)  {
            console.log("Using already loaded backend Refresh URL: '" + RefreshBaseUrl + "'");
            return next.handle(req);
        }

        // Not loaded yet, so read from SSR response
        return next.handle(req)
            .pipe(map(e => this.handleResponse(e)));
    }

    private handleResponse(event: HttpEvent<any>): HttpEvent<any> {
        if (event instanceof HttpResponse) {
            const receivedUrl: string | null = event.headers.get("X-Refresh-URL");
            if (receivedUrl) {
                overwriteRefreshUrl(receivedUrl);
                console.log("Received backend Refresh URL: '" + receivedUrl + "'");
            }
        }

        return event;
    }
}
