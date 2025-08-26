import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from "@angular/core";
import { MatRippleModule } from "@angular/material/core";
import { MatTooltipModule, TooltipPosition } from "@angular/material/tooltip";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

@Component({
	selector: "app-text-badge",
	standalone: true,
	imports: [CommonModule, MatRippleModule, MatTooltipModule],
	host: { class: "app-text-badge" },
	templateUrl: "./text-badge.component.html",
	styleUrls: ["./text-badge.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextBadgeComponent extends BaseUiComponent {
	@Input() status: Status = "neutral";
	@Input() size: "xl" | "lg" | "md" | "sm" | "xs" = "lg";
	@Input() isClickable: boolean = false;
	@Input() isIcon: boolean = false;
	@Input() tooltip: string;
	@Input() tooltipPosition: TooltipPosition = "below";

	// [To make its shape round]
	@Input() isRounded: boolean = false;

	// [To make its color inverse]
	@Input() isInverse: boolean = false;
	// [To make its color border]
	@Input() isBorder: boolean = false;
	@Output() clicked = new EventEmitter<MouseEvent>();

	onClick(event: MouseEvent) {
		if (!this.isDisabled) {
			this.clicked.emit(event);
		}
	}
}
