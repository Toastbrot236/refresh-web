import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Observable} from "rxjs";

export class IPForwardInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        let forwardedIps: string = req.headers.get('x-forwarded-for') || '';
        console.debug("Doing SSR IP forward interception for IP addresses: '" + forwardedIps + "'");

        let clonedRequest = req.clone({
            headers: req.headers.set('X-Forwarded-For', forwardedIps)
        });
        return next.handle(clonedRequest);
    }
}
