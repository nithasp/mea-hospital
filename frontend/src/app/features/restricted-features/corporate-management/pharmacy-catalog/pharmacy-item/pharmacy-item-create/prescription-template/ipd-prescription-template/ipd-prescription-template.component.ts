import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { IPrescription, IPreviewCondition } from "@shared/models/interfaces/http/ICorpPharmacyItem";

@Component({
	selector: "app-ipd-prescription-template",
	templateUrl: "./ipd-prescription-template.component.html",
	styleUrls: ["./ipd-prescription-template.component.scss"]
})
export class IpdPrescriptionTemplateComponent {
	@Input() prescriptionFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() ipdValue: IPrescription;
	@Input() previewConditionList: IPreviewCondition[];

	@Output() templateCopied = new EventEmitter<void>();
	@Output() previewConditionChanged = new EventEmitter<IPreviewCondition[]>();
	@Output() conditionAddModeChanged = new EventEmitter<boolean>();

	public previewValues: any;

	public conditionAddModeOn: boolean = false;

	public previewChanged(changedValue: any) {
		this.previewValues = changedValue;
	}

	public ipdPreviewConditionChanged(changedValue: IPreviewCondition[]) {
		this.previewConditionList = changedValue;
		this.previewConditionChanged.emit(changedValue);
	}

	public ipdConditionAddModeChanged(changedValue: boolean) {
		this.conditionAddModeOn = changedValue;
		this.conditionAddModeChanged.emit(changedValue);
	}

	public copyFromOpd() {
		const opdValues =
			this.prescriptionFormControl.controls.prescription_templates.controls.opd_prescription.getRawValue();

		this.prescriptionFormControl.controls.prescription_templates.patchValue({
			same_as_opd: true,
			ipd_prescription: {
				prescription_code: opdValues.prescription_code,
				prescription_code_id: opdValues.prescription_code_id,
				route: opdValues.route,
				action: opdValues.action,
				dispensing_quantity: opdValues.dispensing_quantity,
				dispensing_unit: opdValues.dispensing_unit,
				dispense_every: opdValues.dispense_every,
				frequency: opdValues.frequency,
				pharmacy_intake_options: {
					intake: opdValues.pharmacy_intake_options.intake,
					options: opdValues.pharmacy_intake_options.options
				},
				prescription_conditions: opdValues.prescription_conditions
			}
		});

		this.templateCopied.emit();
	}
}
