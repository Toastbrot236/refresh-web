import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'theme',
    standalone: true
})
export class ThemePipe implements PipeTransform {
    transform(value: string): string {
        switch (value) {
            case "default": return "Refresh (default)";
            // case "bonsai": return "Bonsai"; // TODO implement
            case "hack": return "Hack";
            case "ultraDark": return "Ultra-Dark";
            case "soundShapes": return "Sound Shapes";
            case "lighthouse": return "Lighthouse";
            case "hotdogStand": return "Hotdog Stand";
            case "vgui": return "Steam Green";
            case "chicago": return "Chicago";
            default: return "Unknown";
        }
    }
}