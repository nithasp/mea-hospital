import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { MasterDataWrapperService } from "../../../setting/core/services/wrapper/master-data-wrapper.service";
import { IDropdownItem } from "../../core/interfaces/http/IDropdownItem";
import { ConsultingForm, ConsultingFormModel } from "../../core/models/forms/consulting.form";
import { ConsultingPayload } from "../../core/models/payloads/consulting.payload";
import { EmployeeViewModel } from "../../core/models/views/employee.view";
import { PatientViewModel } from "../../core/models/views/patient.view";
import { SuggestionViewModel } from "../../core/models/views/suggestion.view";
import { SocialWorkConsultingWrapperService } from "../../core/services/wrapper/social-work-consulting-wrapper.service";

@Component({
	selector: "app-consulting-form-modal",
	templateUrl: "./consulting-form-modal.component.html",
	styleUrls: ["./consulting-form-modal.component.scss"]
})
export class ConsultingFormModalComponent extends BaseComponent implements OnInit {
	isLoading = true;
	isSubmitting = false;
	inputDate = new FormControl("", [Validators.required]);
	formGroup: FormGroup<ConsultingForm>;
	suggestionTypeOption: AutoCompleteOption<IDropdownItem>[] = [];
	socialId = this.data.id;
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	isEditModeRegister = this.data.isEditModeRegister;
	selectedConsulting = this.data.selectedConsulting;
	isRegister = this.data.isRegister;
	suggestionId = this.data.suggestionId;
	socialRegisterId = this.data.socialRegisterId;

	formatToThaiDate = formatToThaiDate;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			isViewMode: boolean;
			id: number | undefined;
			selectedConsulting: SuggestionViewModel | any;
			dataEmployee: EmployeeViewModel;
			dataPatient: PatientViewModel;
			isRegister: boolean;
			suggestionId: string;
			socialRegisterId: string;
			isEditModeRegister: boolean;
		},
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		private socialWorkConsultingWrapperService: SocialWorkConsultingWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<ConsultingFormModalComponent>
	) {
		super();
	}
	ngOnInit() {
		this.initializeForm();
		this.getPatientType();
	}

	initializeForm() {
		this.formGroup = this.fb.group<ConsultingForm>(new ConsultingForm());
		if (this.selectedConsulting) {
			this.formGroup.patchValue(ConsultingFormModel.mapFromViewModel(this.selectedConsulting));
		}
	}

	submitConsultingForm() {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}
		this.isSubmitting = true;

    let body = {
      ...this.formGroup.getRawValue(),
      suggestion_type_name: this.suggestionTypeOption.find(i => i.id === this.formGroup.value.suggestion_type)?.value
    }
    
		const payload = ConsultingPayload.mapFromFormModel(body as ConsultingFormModel);

		if (this.isRegister) {
			if (this.isEditModeRegister) {
				if (this.suggestionId) {
					this.socialWorkConsultingWrapperService
						.updateConsulting(this.suggestionId.toString(), payload)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isSubmitting = false))
						)
						.subscribe({
							next: response => {
								this.utilityService.showSnackBarCloseLabel("Social Work Consulting updated successfully");
								// this.dialog.closeAll();
								this.matDialogRef.close({
									isEditModeRegister: this.isEditModeRegister
								});
							},
							error: err => {
								if (err.error.message) {
									return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
								} else return this.utilityService.displayErrorSnackbar(err);
							}
						});
				} else {
					payload.mapSocialId(+this.socialRegisterId);
					payload.mapEmployeeForReferral(this.data.dataEmployee);
					payload.mapPatientForReferral(this.data.dataPatient);
					this.socialWorkConsultingWrapperService
						.addConsulting(payload)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isSubmitting = false))
						)
						.subscribe({
							next: response => {
								this.utilityService.showSnackBarCloseLabel("Social Work Consulting added successfully");
								// this.dialog.closeAll();
								this.matDialogRef.close({
									isEditModeRegister: this.isEditModeRegister
								});
							},
							error: err => {
								if (err.error.message) {
									return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
								} else return this.utilityService.displayErrorSnackbar(err);
							}
						});
				}
			} else {
				this.matDialogRef.close({ data: payload });
			}
		} else {
			if (this.isEditMode && this.socialId) {
				this.socialWorkConsultingWrapperService
					.updateConsulting(this.socialId.toString(), payload)
					.pipe(
						this.pickFirstOrUntil(),
						finalize(() => (this.isSubmitting = false))
					)
					.subscribe({
						next: response => {
							this.utilityService.showSnackBarCloseLabel("Social Work Consulting updated successfully");
							// this.dialog.closeAll();
							this.matDialogRef.close(response);
						},
						error: err => {
							if (err.error.message) {
								return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
							} else return this.utilityService.displayErrorSnackbar(err);
						}
					});
			} else {
				payload.mapEmployeeForReferral(this.data.dataEmployee);
				payload.mapPatientForReferral(this.data.dataPatient);

				this.socialWorkConsultingWrapperService
					.addConsulting(payload)
					.pipe(
						this.pickFirstOrUntil(),
						finalize(() => (this.isSubmitting = false))
					)
					.subscribe({
						next: response => {
							this.utilityService.showSnackBarCloseLabel("Social Work Consulting added successfully");
							// this.dialog.closeAll();
							this.matDialogRef.close(response);
						},
						error: err => {
							if (err.error.message) {
								return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
							} else return this.utilityService.displayErrorSnackbar(err);
						}
					});
			}
		}
	}

	cancelHandler() {
		// TODO: do something after modal close
	}

	private getPatientType() {
		this.masterDataWrapperService.getSuggestionTypes().subscribe({
			next: response => {
				this.suggestionTypeOption = response;
			}
		});
	}
}
