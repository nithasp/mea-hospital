import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";
import { formatChipset } from "@shared/functions/utility.functions";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";

@Component({
	selector: "app-lab-view-basic",
	standalone: true,
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent],
	templateUrl: "./lab-view-basic.component.html",
	styleUrls: ["./lab-view-basic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabViewBasicComponent {
	@Input() viewModalData: CorpLabItemViewModel | CorpLabGroupViewModel;
	@Input() actionName: string = "";

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
