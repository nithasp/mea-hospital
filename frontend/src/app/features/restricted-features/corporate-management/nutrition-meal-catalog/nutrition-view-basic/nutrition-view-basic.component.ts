import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";
import { formatChipset } from "@shared/functions/utility.functions";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";
import { CorpNutritionItemViewModel } from "@shared/models/view/corp-nutrition-item.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";

@Component({
  selector: 'app-nutrition-view-basic',
  standalone: true,
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent, ChipStatusComponent],
  templateUrl: './nutrition-view-basic.component.html',
  styleUrls: ['./nutrition-view-basic.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class NutritionViewBasicComponent {
	@Input() viewModalData: CorpNutritionItemViewModel;
  
  //@Input() viewModalData: CorpLabItemViewModel | CorpLabGroupViewModel;
  
	@Input() actionName: string = "";
	public statusEnum = StatusEnum;

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
