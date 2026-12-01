import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-text-info",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./text-info.component.html",
	styleUrls: ["./text-info.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextInfoComponent extends BaseUiComponent {
	@Input() title: string | null = "";
	@Input() isSubscript: boolean = false;
	// @Input() isWrapText: boolean = false;
	@Input() titleClass: string | null = "text-muted";
}
