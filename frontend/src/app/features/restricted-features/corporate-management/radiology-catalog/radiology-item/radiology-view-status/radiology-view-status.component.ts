import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { RadiologyItemViewModel } from "@shared/models/view/corp-radiology-item.view";

@Component({
	selector: "app-radiology-view-status",
	templateUrl: "./radiology-view-status.component.html",
	styleUrls: ["./radiology-view-status.component.scss"],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipStatusComponent, ChipSetComponent],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class RadiologyViewStatusComponent {
	@Input() viewModalData: RadiologyItemViewModel;
	@Input() actionName: any;

	public statusEnum = StatusEnum;
	public medicalCodeParentList: string[];
	public medicalCodeChildList: string[];

	ngOnInit() {
		if (this.viewModalData.diagnosis_obj && this.viewModalData.diagnosis_obj.length) {
			this.medicalCodeParentList = this.viewModalData.diagnosis_obj.map(
				(medicalCode: any) => medicalCode.medical_code_parent_obj.code_id
			);
			this.medicalCodeParentList = [...new Set(this.medicalCodeParentList)];
			this.medicalCodeChildList = this.viewModalData.diagnosis_obj.map(
				(medicalCode: any) => medicalCode.medical_code_child_obj.code_id
			);
		}
	}
	public formatTmt(row: any) {
		const typeList = row ?? [];

		return typeList.map((ele: ITmt) => {
			return { id: ele.id, value: ele.tmt_name };
		}) as IChipSet[];
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
