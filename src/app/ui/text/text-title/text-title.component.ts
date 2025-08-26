import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-text-title",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./text-title.component.html",
	styleUrls: ["./text-title.component.scss"]
})
export class TextTitleComponent extends BaseUiComponent {
	@Input() spacingBottom: string = "1rem";
	@Input() isSemiBold: boolean = true;
	@Input() isBold: boolean = true;
	@Input() showSelectionCount: boolean = false;
	@Input() selectedCount: number = 0;
	@Input() totalCount: number = 0;
	@Input() spacingTop?: string = "";

	@Input() override classRoot: string = "text-accent-900";
}
