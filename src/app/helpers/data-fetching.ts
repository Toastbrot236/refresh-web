import {ImageLoaderConfig} from "@angular/common";

let ApiBaseUrl: string | undefined;

export function getApiBaseUrl() {
    if (ApiBaseUrl) return ApiBaseUrl;
    if (!process.env) {
        console.error("No environment available, so we cannot read REFRESH_APIV3_BASE_URL! Requests to backend Refresh server will fail!");
        return undefined;
    }

    ApiBaseUrl = process.env['REFRESH_APIV3_BASE_URL'];
    if (!ApiBaseUrl) {
        console.error("Environment variable REFRESH_APIV3_BASE_URL is not set! Requests to backend Refresh server will fail!");
    }

    return ApiBaseUrl;
}

export function getImageLink(hash: string): string {
    return `${getApiBaseUrl()}/assets/${hash}/image`;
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