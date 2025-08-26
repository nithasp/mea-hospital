import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-img-placeholder",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./img-placeholder.component.html",
	styleUrls: ["./img-placeholder.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImgPlaceholderComponent extends BaseUiComponent {
	@Input() width: number = 160;
	@Input() height: number = 90;
	@Input() text: string;
}
