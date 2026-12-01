import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { ConsultSameVisitForm } from "@shared/models/forms/consult-same-visit.form";
import { ConsultTransferTypeForm } from "@shared/models/forms/consult-transfer-type.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-consult-transfer-cerate-edit",
	templateUrl: "./consult-transfer-cerate-edit.component.html",
	styleUrls: ["./consult-transfer-cerate-edit.component.scss"]
})
export class ConsultTransferCerateEditComponent implements OnInit, OnChanges {
	@Input() typeStr: string = "Consult";
	@Input() facilityResourceType: number;
	@Input() stationType: number;
	@Input() organizationId: string;
	@Input() selectedConsultType: string = "consult";
	@Input() priorityData: IRadio[];
	@Input() consultationType: IRadio[] = [];
	@Input() typeData: IRadio[] = [];
	@Input() physicalTherapistReason: Array<AutoCompleteOption<string>>;
	@Input() consultSameVisitForm: FormGroup<ConsultSameVisitForm>;
	@Input() consultTransferTypeForm: any;

	@Output() addMoreEmitting = new EventEmitter<FormGroup<ConsultSameVisitForm> | FormGroup<ConsultTransferTypeForm>>();
	@Output() updateClicking = new EventEmitter<FormGroup<ConsultSameVisitForm> | FormGroup<ConsultTransferTypeForm>>();
	@Output() consultTypeName = new EventEmitter<any>();
	public isEnumDataLoading: boolean;
	public isOrganizationLoading: boolean;
	public consultId: number | null;
	consultationTypeName: string;

	get isEdit(): boolean {
		return !!this.consultId;
	}

	constructor(private fb: FormBuilder, private utilityService: UtilityService) {}

	ngOnInit(): void {
		this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());
		this.consultSameVisitForm.controls.consult_transfer_admit_type.setValue(this.typeData[0].value);
		this.consultSameVisitForm.controls.consult_transfer_admit_type_name.setValue(this.typeData[0].label ?? "");
		this.consultSameVisitForm.controls.priority_type.setValue(this.priorityData[0].value);
		this.consultSameVisitForm.controls.priority_type_name.setValue(this.priorityData[0].label ?? "");
		this.consultSameVisitForm.controls.consultation_type.setValue(this.consultationType[0].value);
		this.consultSameVisitForm.controls.consultation_type_name.setValue(this.consultationType[0].label ?? "");

		this.consultTransferTypeForm = this.fb.group(new ConsultTransferTypeForm());
		this.consultTransferTypeForm.controls.consult_transfer_admit_type.setValue(this.typeData[1].value);
		this.consultTransferTypeForm.controls.consult_transfer_admit_type_name.setValue(this.typeData[1].label ?? "");
		this.consultTransferTypeForm.controls.priority_type.setValue(this.priorityData[0].value);
		this.consultTransferTypeForm.controls.priority_type_name.setValue(this.priorityData[0].label ?? "");
		this.consultTransferTypeForm.controls.consultation_type.setValue(this.consultationType[0].value);
		this.consultTransferTypeForm.controls.consultation_type_name.setValue(this.consultationType[0].label ?? "");
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["consultSameVisitForm"] && !changes["consultSameVisitForm"].firstChange) {
			this.consultId = this.consultSameVisitForm.controls.id.value;
			const typeValue = this.consultSameVisitForm.controls.consult_transfer_admit_type_name.value;
			if (typeValue) {
				this.typeStr = typeValue;
			} else {
				this.typeStr = "Consult";
			}

			if (this.typeStr === "Transfer") {
				this.consultSameVisitForm.controls.consult_transfer_admit_type_name.setValue(this.typeStr);
				this.consultTransferTypeForm = this.consultSameVisitForm;
			}
		}

		if (changes["consultTransferTypeForm"] && !changes["consultTransferTypeForm"].firstChange) {
			this.consultId = this.consultTransferTypeForm.controls.id.value;
		}
	}

	public addMoreInTransferForm() {
		this.consultTransferTypeForm.markAllAsTouched();
		if (this.consultTransferTypeForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		this.addMoreEmitting.emit(this.consultTransferTypeForm);
	}

	public updateInTransferForm() {
		this.consultTransferTypeForm.markAllAsTouched();
		if (this.consultTransferTypeForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		this.updateClicking.emit(this.consultTransferTypeForm);
	}

	public addMoreInConsultForm() {
		this.consultSameVisitForm.markAllAsTouched();
		if (this.consultSameVisitForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		this.addMoreEmitting.emit(this.consultSameVisitForm);
	}

	public updateInConsultForm() {
		this.consultSameVisitForm.markAllAsTouched();
		if (this.consultSameVisitForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		this.updateClicking.emit(this.consultSameVisitForm);
	}

	public typeChanges(typeId: number) {
		this.consultSameVisitForm.controls.consult_transfer_admit_type_name.setValue(
			this.typeData.find(item => item.value === typeId)?.label ?? ""
		);

		const formObj = this.consultSameVisitForm.getRawValue();
		const typeValue = formObj.consult_transfer_admit_type_name;
		if (typeValue) {
			this.typeStr = typeValue;
		} else {
			this.typeStr = "Consult";
		}

		if (this.typeStr === "Transfer") {
			this.consultTransferTypeForm.controls.consult_transfer_admit_type_name.setValue(this.typeStr);
      this.consultTransferTypeForm.controls.consultation_type.setValue(this.consultationType[0].value);
      this.consultSameVisitForm.controls.date.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
      this.consultTransferTypeForm.controls.date.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
		}
	}

	public consultationTypeChanges(typeId: number) {
		let consultationName = this.consultationType.find(item => item.value === typeId)?.label;
		let typeValue = this.consultSameVisitForm.controls.consult_transfer_admit_type_name.value;

		if (consultationName === "Appointment" && typeValue === "Consult") {
			typeValue = typeValue + " (apt)";
			this.consultationTypeName = consultationName;
			this.consultTypeName.emit(this.consultationTypeName);
		} else {
			typeValue = typeValue?.split(" ")[0] ?? "";
			this.consultationTypeName = consultationName ?? "";
			this.consultTypeName.emit(this.consultationTypeName);
		}
		this.consultSameVisitForm.controls.consult_transfer_admit_type_name.setValue(typeValue);
		this.consultSameVisitForm.controls.consultation_type_name.setValue(consultationName ?? "");
	}
}
