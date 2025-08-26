import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-card-inner",
	standalone: true,
	imports: [CommonModule, MatCardModule],
	templateUrl: "./card-inner.component.html",
	styleUrls: ["./card-inner.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardInnerComponent extends BaseUiComponent {
	@Input() isElevated: boolean = true;
  @Input() cardContentClass: string = "";
}
