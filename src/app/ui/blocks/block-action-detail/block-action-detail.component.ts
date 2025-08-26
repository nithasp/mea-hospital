import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-block-action-detail",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./block-action-detail.component.html",
	styleUrls: ["./block-action-detail.component.scss"]
})
export class BlockActionDetailComponent extends BaseUiComponent {
	@Input() bgColor: string = "";
	@Input() borderColor: string = "";
	@Input() footerAction: boolean = true;
	@Input() isBorder: boolean = false;
}
