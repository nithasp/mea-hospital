import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";

@Component({
	selector: "app-lab-view-status",
	standalone: true,
	imports: [CommonModule, TranslocoModule, ChipStatusComponent, ChipSetComponent, IsEmptyPipe],
	templateUrl: "./lab-view-status.component.html",
	styleUrls: ["./lab-view-status.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabViewStatusComponent {
	@Input() viewModalData: CorpLabItemViewModel | CorpLabGroupViewModel;

	public statusEnum = StatusEnum;

	public formatTmt(row: any) {
		const typeList = row ?? [];

		return typeList?.map((ele: ITmt) => {
			return { id: ele.id, value: ele.tmt_name };
		}) as IChipSet[];
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
