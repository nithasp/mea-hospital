import { Component, Input } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { IPatientCondition } from "@shared/models/interfaces/http/IPatientCondition";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-lab-item-content-view",
	templateUrl: "./lab-item-content-view.component.html",
	styleUrls: ["./lab-item-content-view.component.scss"]
})
export class LabItemContentViewComponent {
	@Input() viewModalData: CorpLabItemViewModel;

	public statusEnum = StatusEnum;
	public resultValueColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("patient_condition", {}, "corporateManagement"),
			valueFieldPath: ["patient_condition"],
			fieldId: "patient_condition",
			minWidth: 250,
			width: "40%",
			class: "align-top"
		},
		{
			columnLabel: this.translocoService.selectTranslate("normal_range", {}, "corporateManagement"),
			tooltip: "normal_range_tooltip",
			tooltipClass: "text-primary-default",
			valueFieldPath: ["normal_range"],
			fieldId: "normal_range",
			width: "23%"
		},
		{
			columnLabel: this.translocoService.selectTranslate("critical_range", {}, "corporateManagement"),
			tooltip: "critical_range_tooltip",
			tooltipClass: "text-warn-default",
			valueFieldPath: ["critical_range"],
			fieldId: "critical_range",
			width: "23%"
		},
		{
			columnLabel: this.translocoService.selectTranslate("diff_value", {}, "corporateManagement"),
			tooltip: "diff_value_tooltip",
			tooltipClass: "text-yellow-default",
			valueFieldPath: ["diff_value"],
			fieldId: "diff_value"
		}
	];

	public resultChoiceColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("patient_condition", {}, "corporateManagement"),
			valueFieldPath: ["patient_condition"],
			fieldId: "patient_condition",
			minWidth: 250,
			width: "40%",
			class: "align-top"
		},
		{
			columnLabel: this.translocoService.selectTranslate("choice", {}, "corporateManagement"),
			valueFieldPath: ["choice"],
			fieldId: "choice"
		}
	];

	constructor(private translocoService: TranslocoService) {}

	public formatPatientCondition(row: any) {
		const typeList = row ?? [];

		return typeList.map((ele: IPatientCondition) => {
			return { id: ele.id, value: `${ele.patient_condition_id}: ${ele.patient_condition_detail}` };
		}) as IChipSet[];
	}
}
