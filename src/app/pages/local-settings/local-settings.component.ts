import { FormControl, FormGroup } from "@angular/forms";
import { ThemeService } from "../../services/theme.service";
import { Component } from "@angular/core";
import { PageTitleComponent } from "../../components/ui/text/page-title.component";


@Component({
    selector: 'app-local-settings',
    imports: [
    PageTitleComponent
],
    templateUrl: './local-settings.component.html',
    styles: ``
})

// Allows the user to change settings which are locally saved, regardless of whether they're authed
// (currently that's just themes, but in the future, this could also include other stuff, like language)
export class LocalSettingsComponent {
    settingsForm = new FormGroup({
        currentTheme: new FormControl(),
    });

    constructor(protected theme: ThemeService) 
    {
        
    }
}