import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PopoverModule } from "@ui/popover/popover.module";
import { IconComponent } from "@ui/icon/icon.component";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { MatTooltipModule } from "@angular/material/tooltip";
import { ChipComponent } from "@ui/chips/chip/chip.component";

@Component({
	selector: "app-individual-plan-chip",
	standalone: true,
	imports: [
		CommonModule,
		MatTooltipModule,
		TranslocoModule,
		PopoverModule,
		IconComponent,
		CommonTimePipe,
		ChipComponent
	],
	templateUrl: "./individual-plan-chip.component.html",
	styleUrls: ["./individual-plan-chip.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class IndividualPlanChipComponent {
	@Input() plan: any;

	public isPopoverOpen: boolean = false;

	public closePopover(event: Event) {
		event.stopPropagation();

		this.isPopoverOpen = false;
	}

	public openPopover(event: Event) {
		event.stopPropagation();

		this.isPopoverOpen = true;
	}
}
