import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-card-stroked",
	standalone: true,
	imports: [CommonModule, MatCardModule],
	templateUrl: "./card-stroked.component.html",
	styleUrls: ["./card-stroked.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardStrokedComponent extends BaseUiComponent {
	@Input() isElevated: boolean = true;
}
