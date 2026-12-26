import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Observable} from "rxjs";
import { overwriteRefreshUrl, RefreshBaseUrl } from '../../helpers/data-fetching';

export class SendApiUrlInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        if (!RefreshBaseUrl) {
            const fromEnv: string | undefined = process.env['REFRESH_APIV3_BASE_URL'];

            if (!fromEnv) {
                const fallbackUrl: string = "https://lbp.lbpbonsai.com/api/v3";
                console.warn("Couldn't load REFRESH_APIV3_BASE_URL env variable, falling back to '" + fallbackUrl + "'!");
                overwriteRefreshUrl(fallbackUrl);
            }
            else {
                console.warn("Loaded REFRESH_APIV3_BASE_URL: '" + RefreshBaseUrl + "'!");
                overwriteRefreshUrl(fromEnv);
            }
        }
        else {
            console.warn("Using already loaded REFRESH_APIV3_BASE_URL: '" + RefreshBaseUrl + "'!");
        }

        let clonedRequest = req.clone({
            headers: req.headers.set('X-Refresh-URL', RefreshBaseUrl ?? "")
        });
        return next.handle(clonedRequest);
    }
}
