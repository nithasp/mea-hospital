import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { IPrescription, IPreviewCondition } from "@shared/models/interfaces/http/ICorpPharmacyItem";

@Component({
	selector: "app-opd-prescription-template",
	templateUrl: "./opd-prescription-template.component.html",
	styleUrls: ["./opd-prescription-template.component.scss"]
})
export class OpdPrescriptionTemplateComponent {
	@Input() prescriptionFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() opdValue: IPrescription;
	@Input() previewConditionList: IPreviewCondition[];
	@Output() previewConditionChanged = new EventEmitter<IPreviewCondition[]>();
	@Output() conditionAddModeChanged = new EventEmitter<boolean>();

	public previewValues: any;

	public conditionAddModeOn: boolean = false;

	public previewChanged(changedValue: any) {
		this.previewValues = changedValue;
	}

	public opdPreviewConditionChanged(changedValue: IPreviewCondition[]) {
		this.previewConditionList = changedValue;
		this.previewConditionChanged.emit(changedValue);
	}

	public opdConditionAddModeChanged(changedValue: boolean) {
		this.conditionAddModeOn = changedValue;
		this.conditionAddModeChanged.emit(changedValue);
	}
}
