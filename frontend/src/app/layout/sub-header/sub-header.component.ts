import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";

@Component({
	selector: "app-sub-header",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./sub-header.component.html",
	styleUrls: ["./sub-header.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubHeaderComponent {
	// [Apply only to Root/most-outer element of component]
	@Input() classRoot: string = "";
}
