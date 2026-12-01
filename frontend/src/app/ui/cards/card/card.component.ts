import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-card",
	standalone: true,
	imports: [CommonModule, MatCardModule],
	templateUrl: "./card.component.html",
	styleUrls: ["./card.component.scss"]
})
export class CardComponent extends BaseUiComponent {
	@Input() isElevated: boolean = false;
	@Input() borderColor: string = "";
	@Input() Rounder?: string = "";
	@Input() isBorder?: boolean = true;
}
