import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, TemplateRef } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule, TooltipPosition } from "@angular/material/tooltip";
import { ButtonComponent } from "@ui/button/button.component";
import { IconSize } from "@ui/icon/icon.type";
import { PopoverTriggerEvent } from "@ui/popover/models/popover.interfaces";
import { PopoverModule } from "@ui/popover/popover.module";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-icon",
	standalone: true,
	host: { class: "icon-host" },
	imports: [CommonModule, MatIconModule, MatTooltipModule, ButtonComponent, PopoverModule],
	templateUrl: "./icon.component.html",
	styleUrls: ["./icon.component.scss"]
})
export class IconComponent extends BaseUiComponent {
	@Input() icon!: string;
	@Input() size: IconSize | string = "md";

	@Input() message: string | undefined;
	@Input() tooltipPosition: TooltipPosition = "right";

	@Input() mode: "tooltip" | "popover" = "tooltip";
	@Input() popoverTriggerOn: PopoverTriggerEvent = "click";
	@Input() popoverClass: string = "";
	@Input() popoverPrefixIcon: string = "";
	@Input() popoverPrefixIconClass: string = "";
	@Input() popoverTemplateRef: TemplateRef<any> | null;
	@Input() matTooltipClass: string = "";

	@Input() isCustomColor: boolean = false;

	@Output() clicked = new EventEmitter<void>();

	iconClicked() {
		this.clicked.emit();
	}
}
