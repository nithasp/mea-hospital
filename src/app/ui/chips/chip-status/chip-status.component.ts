import { CommonModule } from "@angular/common";
import {
	ChangeDetectionStrategy,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	Output,
	SimpleChanges
} from "@angular/core";
import { MatChipsModule } from "@angular/material/chips";
import { MatMenuModule } from "@angular/material/menu";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

import { IChipStatus } from "../chips.interfaces";
import { ChipsSize } from "../chips.type";

@Component({
	selector: "app-chip-status",
	standalone: true,
	imports: [CommonModule, MatChipsModule, MatMenuModule, IconComponent, LoaderComponent],
	templateUrl: "./chip-status.component.html",
	styleUrls: ["./chip-status.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChipStatusComponent extends BaseUiComponent implements OnChanges {
	@Input() list: IChipStatus[] | null = [];
	@Input() isClickable: boolean = true;
	@Input() size: ChipsSize = "sm";
	@Input() activeStatusText = "";
	@Input() activeStatusIcon = "status";
	@Input() activeStatusIconShow = false;
	@Input() activeStatus: Status = "none";
	@Input() isDisable: boolean = false;

	@Output() selectionChanged = new EventEmitter<string | number | boolean>();

	filteredList: IChipStatus[] = [];

	ngOnChanges(changes: SimpleChanges) {
		if (changes["activeStatus"] || changes["activeStatusText"] || changes["list"]) {
			this.setFilteredChipList();
		}
	}

	onSelectionChanged(selectedId: string | number | boolean) {
		this.selectionChanged.emit(selectedId);
	}

	setFilteredChipList() {
		if (this.list) {
			this.filteredList = this.list.filter(item => item.value !== this.activeStatusText);
		}
	}
}
