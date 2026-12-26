import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Observable} from 'rxjs';
import {RefreshBaseUrl} from "../../helpers/data-fetching";

export class ApiBaseInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
      req = req.clone({
        url: RefreshBaseUrl + req.url,
      });

      return next.handle(req);
    }
}
