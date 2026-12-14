import {Inject, Injectable, PLATFORM_ID} from "@angular/core";
import {isPlatformBrowser} from "@angular/common";

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private readonly themeKey: string = "theme";
    private readonly isBrowser: boolean;

    private useFullPageWidth: boolean = false;

    constructor(@Inject(PLATFORM_ID) platformId: Object) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    public IsThemingSupported(): boolean {
        return this.isBrowser;
    }

    public SetTheme(theme: string): void {
        if(!this.IsThemingSupported()) return;

        localStorage.setItem(this.themeKey, theme);

        // @ts-ignore
        return document.getRootNode().children[0].className = theme;
    }

    public GetTheme(): string {
        if(!this.IsThemingSupported()) return "default";

        // @ts-ignore
        return document.getRootNode().children[0].className ?? "default";
    }
}
