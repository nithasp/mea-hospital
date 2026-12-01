import { forkJoin } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatDialogModule } from "@angular/material/dialog";
import { TranslocoModule, TranslocoService, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	IMedicationDueFormInterface,
	MedicationDueForm,
	PatientOrderMedicationFormModel
} from "@shared/models/forms/patient-order-medication.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { CommonModule } from "@angular/common";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { DoctorSignBlockComponent } from "@shared/components/feature/doctor-sign-block/doctor-sign-block.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { MedicationInfoBlockComponent } from "@shared/components/feature/medication-info-block/medication-info-block.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CommonPatientInfoComponent } from "@shared/components/feature/common-patient-info/common-patient-info.component";
import { DoctorInfoBlockComponent } from "@shared/components/feature/doctor-info-block/doctor-info-block.component";

@Component({
	selector: "app-due-form-dialog",
	templateUrl: "./due-form-dialog.component.html",
	styleUrls: ["./due-form-dialog.component.scss"],
  standalone: true,
  imports: [
		CommonModule,
		IconComponent,
    ButtonComponent,
    DialogComponent,
    MatDialogModule,
    DoctorSignBlockComponent, 
    InputRadioComponent,
    MedicationInfoBlockComponent,
    InputTextComponent,
    InputCheckboxComponent,
    BlockInfoComponent,
    CommonPatientInfoComponent,
    DoctorInfoBlockComponent,
    TranslocoModule
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class DueFormDialogComponent extends BaseComponent implements OnInit {
	public supportingReasons: AutoCompleteOption<any>[] = [];
	public dispensingReasons: IRadio[] = [];
	public dueFormGroup: FormGroup<MedicationDueForm>;
	public isEdit: boolean = false;

	constructor(
		private sharedWrapperService: SharedWrapperService,
		private fb: FormBuilder,
		private utilityService: UtilityService,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private matDialogRef: MatDialogRef<DueFormDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			visitData: VisitViewModel;
			medicationRowData: PatientOrderMedicationFormModel[];
			dueFormGroup: IMedicationDueFormInterface;
			createdDateTime?: string;
			mode: "edit" | "add";
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.fetchSupportingReasons();
	}

	private fetchSupportingReasons() {
		const supportingEnumList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.DUE_FORM_SUPPORTING_REASON };
		const dispensingEnumList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.DUE_FORM_DISPENSING };

		forkJoin([
			this.sharedWrapperService.getEnumType(supportingEnumList),
			this.sharedWrapperService.getEnumType(dispensingEnumList)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([supportingEnumList, dispensingEnumList]) => {
					this.supportingReasons = supportingEnumList;

					dispensingEnumList.forEach(enumItem => {
						this.dispensingReasons.push({
							value: enumItem.id,
							label: enumItem.value?.toString(),
							thaiLabel: enumItem.value?.toString()
						});
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public supportingReasonChange(isChecked: boolean, id: number) {
		const supportReasonIds = this.dueFormGroup.controls.due_support_reason_request.value ?? [];

		const isValueExists = supportReasonIds.findIndex(item => item === id);

		if (isChecked && isValueExists === -1) {
			this.dueFormGroup.controls.due_support_reason_request.setValue([...supportReasonIds, id]);
		} else {
			supportReasonIds.splice(isValueExists, 1);
			this.dueFormGroup.controls.due_support_reason_request.setValue(supportReasonIds);
		}
	}

	public isSupportReasonChecked(reasonId: number) {
		const supportReasonIds = this.dueFormGroup.controls.due_support_reason_request.value ?? [];

		return supportReasonIds.findIndex(item => item === reasonId) > -1;
	}

	public initializeForm() {
		this.dueFormGroup = this.fb.group(new MedicationDueForm());
		this.dueFormGroup.patchValue(this.data.dueFormGroup);
	}

	public onSubmitDueForm() {
		this.matDialogRef.close(this.dueFormGroup.getRawValue());
	}

	public openPrintModal() {
		const dueDialog = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				fetchApi: this.getDuePDF,
				filters: {
					patient_uuid: this.data.visitData.patientIdUlid,
					visit_uuid: this.data.visitData.visitIdUlid,
					order_no: this.data.medicationRowData[0]?.order_id,
					item_id: this.data.medicationRowData[0]?.medication_item_id
				}
			}
		});

		dueDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => dueDialog.componentInstance.previewSelectedPDF());

		dueDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {});
	}

	public getDuePDF = (filters: { patient_uuid: string; visit_uuid: string; order_no: number; item_id: string }) => {
		return this.patientOrderWrapperService.getDuePDFReport(filters);
	};
}
