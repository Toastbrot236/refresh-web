import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { ContainerComponent } from './container.component';
import { DividerComponent } from './divider.component';
import { RouterLink } from '@angular/router';
import { PaneTitleComponent } from './text/pane-title.component';

@Component({
    selector: 'app-preview-panel',
    imports: [
    ContainerComponent,
    DividerComponent,
    RouterLink,
    PaneTitleComponent
],
    template: `
        <app-container class="w-full">
            <div class="flex flex-row flex-grow flex-wrap justify-between gap-x-2 gap-y-1">
                <app-pane-title>
                    @if (route) {
                        <a class="text-link hover:text-link-hover hover:underline" [routerLink]="route">
                            {{ title }}
                        </a>
                    }
                    @else {
                        <p>{{ title }}</p>
                    }
                </app-pane-title>

                <ng-content select="[rightOfTitle]" />
            </div>

            <app-divider />

            <ng-content select="[content]" />
        </app-container>
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: ``
})
export class PreviewPanelComponent {
    @Input({required: true}) title: string = "Some Title";
    @Input() route: string | undefined; // if set, make title a hyperlink
}
