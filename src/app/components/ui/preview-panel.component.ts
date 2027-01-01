import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { ContainerComponent } from './container.component';
import { PageTitleComponent } from './text/page-title.component';
import { DividerComponent } from './divider.component';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-preview-panel',
    imports: [
    ContainerComponent,
    PageTitleComponent,
    DividerComponent,
    RouterLink
],
    template: `
        <app-container class="w-full">
            <app-page-title>
                @if (route) {
                    <a [routerLink]="route">
                        {{ title }}
                    </a>
                }
                @else {
                    <p>{{ title }}</p>
                }
            </app-page-title>

            <ng-content select="[rightOfTitle]" />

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
