import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatChipsModule } from "@angular/material/chips";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ChipsSize, ChipsVariant } from "@ui/chips/chips.type";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

@Component({
	selector: "app-chip",
	standalone: true,
	imports: [CommonModule, MatChipsModule, IconComponent, IsEmptyPipe],
	templateUrl: "./chip.component.html",
	styleUrls: ["./chip.component.scss"]
})
export class ChipComponent extends BaseUiComponent {
	@Input() value: string | null;
	@Input() isClickable: boolean = true;
	@Input() isRemovable: boolean = false;
	@Input() size: ChipsSize = "sm";
	@Input() variant: ChipsVariant = "flat";
	@Input() status: Status = "none";
	@Input() displayedChipCount: number | undefined = 1;
	@Input() iconColor: string;
	@Input() iconPrefix: string;
	@Input() iconPrefixMessage: string;
	@Input() iconSuffix: string | undefined;
	@Input() iconSuffixMessage: string | undefined;
	@Input() classChipNumber: string;
	@Input() isDashHidden: boolean = false;
	@Input() isScrollChip: boolean = false;
	@Input() isWrap: boolean = true;

	// [To make its color inverse]
	@Input() isInverse: boolean = false;
	@Input() isConcealPatient: boolean = false;

	@Output() removedChip = new EventEmitter<IChipSet>();

	remove() {
		this.removedChip.emit();
	}
}
