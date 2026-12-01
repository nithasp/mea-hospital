import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { PopoverModule } from "@ui/popover/popover.module";

@Component({
	selector: "app-progress-status-wrapper",
	standalone: true,
	imports: [CommonModule, LoaderComponent, ButtonComponent, IconComponent, PopoverModule],
	templateUrl: "./progress-status-wrapper.component.html",
	styleUrls: ["./progress-status-wrapper.component.scss"]
})
export class ProgressStatusWrapperComponent {
	@Input() isSaving = false;
	@Input() isSaved: boolean | null = null;
	@Input() errorMessage: string | null = null;
}
