import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ICommonFilters } from "../../core/interfaces/base/IFilters";
import { IDropdownItem } from "../../core/interfaces/http/IDropdownItem";
import { HospitalForm, HospitalFormModel } from "../../core/models/forms/hospital.form";
import { HospitalPayload } from "../../core/models/payloads/hospital.payload";
import { HospitalViewModel } from "../../core/models/views/hospital.view";
import { HospitalWrapperService } from "../../core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../../core/services/wrapper/master-data-wrapper.service";
import { ConfirmActionModalComponent } from "../../shared-modal/confirm-action-modal/confirm-action-modal.component";

@Component({
	selector: "app-hospital-form-modal",
	templateUrl: "./hospital-form-modal.component.html",
	styleUrls: ["./hospital-form-modal.component.scss"]
})
export class HospitalFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<HospitalForm>;

	isLoading = true;
	isSubmitting = false;

	hospitalTypes: AutoCompleteOption<IDropdownItem>[] = [];
	isEditMode = this.data.isEditMode;
	isEnabled = this.data.selectedHospital?.enabled;
	pageConfig: ICommonFilters = {
		per_page: DEFAULT_PAGE_SIZE,
		page: 1
	};

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<HospitalFormModalComponent>,
		private matDialog: MatDialog,
		private hospitalWrapperService: HospitalWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: number;
			selectedHospital?: HospitalViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getHospitalTypes();
	}

	initializeForm() {
		this.formGroup = this.fb.group<HospitalForm>(new HospitalForm());
		if (this.data.selectedHospital) {
			this.formGroup.patchValue(HospitalFormModel.mapFromViewModel(this.data.selectedHospital));
		}
		if (this.data.isEditMode) {
			this.formService.setInitialFormValue(this.formGroup.value);
		}
	}

	submit() {
		this.formGroup.markAllAsTouched();

		if (
			this.formGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.formGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = HospitalPayload.mapFromFormModel(this.formGroup.getRawValue() as HospitalFormModel);

		if (this.isEditMode) {
			this.masterDataWrapperService
				.updateHospital(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Hospital updated successfully");
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			this.hospitalWrapperService
				.addHospital(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Hospital added successfully");
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	openDeleteDialog() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate(
						"Once deleted, the hospital will become inactive and will be detached from linked entries automatically. Are you sure you want to delete this hospital?",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("Delete Hospital", {}, "shared"),
					deleteActionCallback: () => this.deleteHospital(this.data.id),
					successMsg: this.translocoService.translate("Hospital detached successfully", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.matDialogRef.close(response);
					}
				}
			});
	}
	openUpdateStatusDialog() {
		this.matDialog
			.open(ConfirmActionModalComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: this.isEnabled === 1 ? "warning-rounded" : "redo",
					title: this.translocoService.selectTranslate("Confirm Update Hospital Status", {}, "setting"),
					description: this.translocoService.selectTranslate(
						this.isEnabled === 1
							? "Once confirm, the hospital status will become inactive. Are you sure you want to update this hospital status?"
							: "Once confirm, the hospital status will become active. Are you sure you want to update this hospital status?",
						{},
						"setting"
					),
					confirmButton: {
						text: this.isEnabled === 1 ? "Confirm inactive" : "Confirm active",
						icon: this.isEnabled === 1 ? "warning-rounded" : "redo",
						color: this.isEnabled === 1 ? "warn" : "primary"
					},
					confirmActionCallback: () => this.updateStatusHospital(this.data.id, this.isEnabled === 1 ? 2 : 1),
					successMsg: this.translocoService.translate("Hospital Status update successfully", {}, "setting")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.matDialogRef.close(response);
					}
				}
			});
	}

	deleteHospital = (id: number) => {
		return this.masterDataWrapperService.deleteHospital(id);
	};
	updateStatusHospital = (id: number, status: number) => {
		return this.masterDataWrapperService.updateStatusHospital(id, status);
	};

	/**
	 * Private methods
	 */

	private getHospitalTypes() {
		this.hospitalWrapperService.getHospitalTypes().subscribe({
			next: response => {
				this.hospitalTypes = response;
			}
		});
	}
}
