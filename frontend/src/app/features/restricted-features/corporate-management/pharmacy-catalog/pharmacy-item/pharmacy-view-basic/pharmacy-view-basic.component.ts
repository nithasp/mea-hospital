import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { formatChipset } from "@shared/functions/utility.functions";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { GenericNameViewModel } from "@shared/models/view/genric-name.view";

@Component({
	selector: "app-pharmacy-view-basic",
	templateUrl: "./pharmacy-view-basic.component.html",
	styleUrls: ["./pharmacy-view-basic.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipStatusComponent, ChipSetComponent]
})
export class PharmacyViewBasicComponent {
	@Input() viewModalData: CorpPharmacyItemViewModel;
	public statusEnum = StatusEnum;

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}

	public formatGenericNameByChipSet(value: GenericNameViewModel[]) {
		return formatChipset(value.map(row => row.generic_name));
	}
}
