import { CommonModule } from "@angular/common";
import { Component, Input, ViewEncapsulation } from "@angular/core";
import { MatProgressBarModule, ProgressBarMode } from "@angular/material/progress-bar";
import { MatProgressSpinnerModule, ProgressSpinnerMode } from "@angular/material/progress-spinner";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-loader-content",
	standalone: true,
	host: {
		class: "loader-content",
		"[class.loader-content-loading]": "isLoading"
	},
	templateUrl: "./loader-content.component.html",
	styleUrls: ["./loader-content.component.scss"],
	encapsulation: ViewEncapsulation.None,
	imports: [CommonModule, MatProgressSpinnerModule, MatProgressBarModule]
})
export class LoaderContentComponent extends BaseUiComponent {
	@Input() type: "spinner" | "bar" = "spinner";
	@Input() mode: ProgressSpinnerMode | ProgressBarMode = "indeterminate";

	@Input() strokeWidth = 4;
	@Input() diameter = 48;
	@Input() bufferValue = 0;
	@Input() value: number | undefined = 0;
	@Input() isBackdrop = false;
}
