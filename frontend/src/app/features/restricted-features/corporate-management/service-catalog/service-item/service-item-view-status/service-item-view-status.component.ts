import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { formatChipset } from "@shared/functions/utility.functions";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { CorpServiceItemViewModel } from "@shared/models/view/corp-service-item.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-service-item-view-status",
	templateUrl: "./service-item-view-status.component.html",
	styleUrls: ["./service-item-view-status.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceItemViewStatusComponent {
	@Input() viewModalData: CorpServiceItemViewModel;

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

	public formatTmt(row: ITmt[]) {
		const tmtArr = row ?? [];

		return tmtArr.map((ele: ITmt) => {
			return { id: ele.id, value: ele.tmt_name };
		}) as IChipSet[];
	}

	public getChipDisplayCount(chipData: ITmt[]) {
		return chipData?.length ?? 1;
	}
}
