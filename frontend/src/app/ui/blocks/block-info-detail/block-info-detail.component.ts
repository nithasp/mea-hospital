import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { CardStrokedComponent } from "@ui/cards/card-stroked/card-stroked.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-block-info-detail",
	standalone: true,
	imports: [CommonModule, CardStrokedComponent],
	templateUrl: "./block-info-detail.component.html",
	styleUrls: ["./block-info-detail.component.scss"]
})
export class BlockInfoDetailComponent extends BaseUiComponent {
	@Input() cardImg: boolean = false;
	@Input() size: string = "xs";
	@Input() cardClassRoot: string = "";
	@Input() bgColor: string = "";
	@Input() isGrow: boolean = false;
	@Input() isItemStart: boolean = false;
	@Input() headerContentGrow: boolean = false;
	@Input() isCardBorderNone: boolean = false;
	@Input() isElevated: boolean = true;
}
