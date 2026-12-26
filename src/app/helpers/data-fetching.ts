import {ImageLoaderConfig} from "@angular/common";

export var RefreshBaseUrl: string | undefined;

export function overwriteRefreshUrl(newUrl: string) {
    RefreshBaseUrl = newUrl;
}

export function getImageLink(hash: string): string {
    return `${RefreshBaseUrl}/assets/${hash}/image`;
}

export function loadImage(config: ImageLoaderConfig) {
    if(config.src.startsWith("/")) return config.src;
    if(config.src.startsWith("http")) return config.src;

    // Only consider SHA1 asset hashes
    // Naturally filters out GUIDs, and blank hashes.
    let expectedLen = config.src.startsWith("psp/") ? 44 : 40;
    if(config.src.length != expectedLen) return "/assets/missingLevel.svg";

    return getImageLink(config.src);
}

export function getWebsiteRepoUrl(): string {
    return "https://github.com/LittleBigRefresh/refresh-web";
}