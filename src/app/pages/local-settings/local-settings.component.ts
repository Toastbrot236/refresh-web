import { FormControl, FormGroup } from "@angular/forms";
import { ThemeService } from "../../services/theme.service";
import { Component } from "@angular/core";
import { PageTitleComponent } from "../../components/ui/text/page-title.component";
import { DropdownRadioButtonComponent } from "../../components/ui/form/dropdown-radio-button-group.component";
import { ThemePipe } from "../../pipes/theme.pipe";


@Component({
    selector: 'app-local-settings',
    imports: [
        PageTitleComponent,
        DropdownRadioButtonComponent,
    ],
    providers: [
        ThemePipe,
    ],
    templateUrl: './local-settings.component.html',
    styles: ``
})

// Allows the user to change settings which are locally saved, regardless of whether they're authed
// (currently that's just themes, but in the future, this could also include other stuff, like language)
export class LocalSettingsComponent {
    form = new FormGroup({
        currentTheme: new FormControl(),
    });

    constructor(protected theme: ThemeService, protected themePipe: ThemePipe) 
    {
        this.form.controls.currentTheme.setValue(theme.GetTheme());

        this.form.controls.currentTheme.valueChanges.subscribe(value => {
            if (value !== null) {
                console.log("Changing theme to '" + value + "'!");
                this.theme.SetTheme(value);
            }
        });
    }
}