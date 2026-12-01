import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { formatChipset } from "@shared/functions/utility.functions";
import { CorpSupplyItemViewModel } from "@shared/models/view/corp-supply-item.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";

@Component({
	standalone: true,
	selector: "app-supply-view-basic",
	templateUrl: "./supply-view-basic.component.html",
	styleUrls: ["./supply-view-basic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent]
})
export class SupplyViewBasicComponent {
	@Input() basicViewModel: CorpSupplyItemViewModel;

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
