import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { DiseaseViewModel } from "../../../setting/core/models/views/disease.view";
import {
	AddMedicalFeeDiseaseModalForm,
	AddMedicalFeeDiseaseModalFormModel
} from "../../core/models/forms/add-medical-fee-disease-modal.form";
import { AddMedicalFeeDiseaseModalPayload } from "../../core/models/payloads/add-medical-fee-disease-modal.payload";

@Component({
	selector: "app-add-medical-fee-disease-modal",
	templateUrl: "./add-medical-fee-disease-modal.component.html",
	styleUrls: ["./add-medical-fee-disease-modal.component.scss"]
})
export class AddMedicalFeeDiseaseModalComponent extends BaseComponent implements OnInit {
	isProcessing = false;
	diseaseOption = this.data?.diseaseOption
		? this.data.diseaseOption.map(item => AutoCompleteOption.mapData<DiseaseViewModel>(item, ["id"], ["value"]))
		: [];
	addMedicalFeeDiseaseModalFormControl: FormGroup<AddMedicalFeeDiseaseModalForm>;
	isCreateMode = this.data.isCreateMode;
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	rowData = this.data.rowData;
	defaultMedicalAmount = this.data.defaultMedicalAmount || null;

	numberToCurrency = numberToCurrency;

	constructor(
		private fb: FormBuilder, // new add
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<AddMedicalFeeDiseaseModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			diseaseOption: DiseaseViewModel[];
			isCreateMode: boolean;
			isEditMode: boolean;
			isViewMode: boolean;
			rowData: any;
			defaultMedicalAmount?: number | null;
		}
	) {
		super();
	}
	ngOnInit() {
		this.addMedicalFeeDiseaseModalFormControl = this.fb.group<AddMedicalFeeDiseaseModalForm>(
			new AddMedicalFeeDiseaseModalForm()
		);
		if (!this.isCreateMode) {
			this.initValue();
		} else {
			this.addMedicalFeeDiseaseModalFormControl.controls.amount.patchValue(this.defaultMedicalAmount);
		}
		this.handleChangeSelectedDisease();
	}

	initValue() {
		this.addMedicalFeeDiseaseModalFormControl.patchValue(
			AddMedicalFeeDiseaseModalFormModel.mapFromViewModel(this.rowData)
		);
	}

	handleChangeSelectedDisease() {
		this.addMedicalFeeDiseaseModalFormControl.controls.disease_id.valueChanges.subscribe((value: any) => {
			const { disease_code, disease_name } = this.addMedicalFeeDiseaseModalFormControl.controls;
			const findDiseaseData = this.diseaseOption.find((e: any) => e.id === value);
			if (findDiseaseData) {
				disease_code.patchValue(findDiseaseData.data.code);
				disease_name.patchValue(findDiseaseData.data.name);
			}
		});
	}

	onClickAddMedicalFeeData() {
		this.addMedicalFeeDiseaseModalFormControl.markAllAsTouched();
		if (this.addMedicalFeeDiseaseModalFormControl.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		const payload = AddMedicalFeeDiseaseModalPayload.mapFromFormModel(
			this.addMedicalFeeDiseaseModalFormControl.getRawValue() as AddMedicalFeeDiseaseModalFormModel
		);

		this.matDialogRef.close({ data: payload, isEditMode: this.isEditMode });
	}

	onRemoveFromList() {
		this.matDialogRef.close({ isRemoveFromList: true });
	}
}
