import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { formatChipset } from "@shared/functions/utility.functions";
import { CorpSupplyItemViewModel } from "@shared/models/view/corp-supply-item.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	standalone: true,
	selector: "app-supply-view-status",
	templateUrl: "./supply-view-status.component.html",
	styleUrls: ["./supply-view-status.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent, ChipStatusComponent]
})
export class SupplyViewStatusComponent {
	@Input() statusModel: CorpSupplyItemViewModel;
	public statusEnum = StatusEnum;

	// public formatTmt(row: any) {
	// 	const typeList = row ?? [];

	// 	return typeList.map((ele: ITmt) => {
	// 		return { id: ele.id, value: ele.tmt_name };
	// 	}) as IChipSet[];
	// }

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}

	public formatTmt(row: CorpSupplyItemViewModel) {
		const typeList = row.tmt_obj ?? [];
		return typeList.map(ele => {
			return { id: ele.id, value: ele.tmt_name };
		}) as IChipSet[];
	}
}
