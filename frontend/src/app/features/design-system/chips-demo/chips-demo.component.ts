import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { ChipTagComponent } from "@ui/chips/chip-tag/chip-tag.component";
import { IChipSet, IChipStatus } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-chips-demo",
	standalone: true,
	imports: [CommonModule, ChipSetComponent, ChipStatusComponent, CardComponent, BlockInfoComponent, ChipTagComponent],
	templateUrl: "./chips-demo.component.html",
	styleUrls: ["./chips-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChipsDemoComponent {
	chipList: IChipSet[] = [
		{
			id: "chip-1",
			value: "chip-1"
		},
		{
			id: "chip-2",
			value: "chip-2"
		},
		{
			id: "chip-3",
			value: "chip-3"
		},
		{
			id: "chip-4",
			value: "chip-4"
		},
		{
			id: "chip-5",
			value: "chip-5"
		}
	];

	chipStatus: IChipStatus[] = [
		{
			id: "status-1",
			value: "status-1",
			status: "active"
		},
		{
			id: "status-2",
			value: "status-2",
			status: "inactive"
		},
		{
			id: "status-3",
			value: "status-3",
			status: "inactive"
		},
		{
			id: "status-4",
			value: "status-4",
			status: "active"
		},
		{
			id: "status-5",
			value: "status-5",
			status: "inactive"
		},
		{
			id: "status-6",
			value: "status-6",
			status: "active"
		}
	];
}
