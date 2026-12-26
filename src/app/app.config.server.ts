import { provideServerRendering } from '@angular/ssr';
import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { appConfig, useInterceptor } from './app.config';
import {provideHttpClient, withFetch} from "@angular/common/http";
import {applyShims} from "./helpers/server-shims";
import { IPForwardInterceptor } from './api/interceptors/ip-forward.interceptor';
import { SendApiUrlInterceptor } from './api/interceptors/send-api-url.interceptor';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    provideHttpClient(withFetch()),
    useInterceptor(IPForwardInterceptor),
    //useInterceptor(SendApiUrlInterceptor),
  ]
};

applyShims();

export const config = mergeApplicationConfig(appConfig, serverConfig);
