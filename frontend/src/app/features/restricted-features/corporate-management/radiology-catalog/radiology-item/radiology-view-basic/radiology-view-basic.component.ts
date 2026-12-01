import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { RadiologyItemViewModel } from "@shared/models/view/corp-radiology-item.view";
import { formatChipset } from "@shared/functions/utility.functions";

@Component({
	selector: "app-radiology-view-basic",
	standalone: true,
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent],
	templateUrl: "./radiology-view-basic.component.html",
	styleUrls: ["./radiology-view-basic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class RadiologyViewBasicComponent {
	@Input() viewModalData: RadiologyItemViewModel;
	@Input() actionName: any;

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
