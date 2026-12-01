import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { MatProgressSpinnerModule, ProgressSpinnerMode } from "@angular/material/progress-spinner";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-loader",
	standalone: true,
	imports: [CommonModule, MatProgressSpinnerModule],
	templateUrl: "./loader.component.html",
	styleUrls: ["./loader.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoaderComponent extends BaseUiComponent {
	@Input() diameter: number = 16;
	@Input() mode: ProgressSpinnerMode = "indeterminate";
}
