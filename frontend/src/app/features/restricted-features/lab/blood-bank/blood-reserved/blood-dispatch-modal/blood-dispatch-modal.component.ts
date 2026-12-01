import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { LabBloodDispatchForm, LabBloodDispatchFormModal } from "@shared/models/forms/lab-blood-dispatch.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { LabBloodDispatchPayload } from "@shared/models/payload/lab-blood-dispatch.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LabBloodReservedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-reserved-wrapper.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-blood-dispatch-modal",
	templateUrl: "./blood-dispatch-modal.component.html",
	styleUrls: ["./blood-dispatch-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class BloodDispatchModalComponent extends BaseComponent implements OnInit {
	public isSubmitting = false;
	public bloodDispatchFormGroup: FormGroup<LabBloodDispatchForm>;
	public masterDataEnum = MasterDataEnum;
	public options: Array<AutoCompleteOption<any>>;
	public organizationId: string = "";
	public staffDetail: any = {};
	public dispatchedList: Array<number[]> = [];
	public todayDate = getCurrentDateTime();
	public currentUser: AppUserViewModel;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private labBloodStockWrapperService: LabBloodStockWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: { dispatchedList: any; organizationId: string; nurseStaffData: IMasterData | undefined },
		private labBloodReservedWrapperService: LabBloodReservedWrapperService,
		private matDialogRef: MatDialogRef<BloodDispatchModalComponent>,
		private authenticationService: AuthenticationService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getCurrentUser();
	}

	getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	public initializeForm() {
		this.bloodDispatchFormGroup = this.fb.group<LabBloodDispatchForm>(new LabBloodDispatchForm());
		this.bloodDispatchFormGroup.controls.dispatched_date.setValue(this.todayDate);
	}

	public collectorStaffFilterAPI = (pageConfig: ICommonFilters, search: string) => {
		if (pageConfig.q.selectedIdOnTop) {
			delete pageConfig.q.selectedIdOnTop;
		}

		if (pageConfig.q.filters) {
			pageConfig.q.filters.status = true;
			pageConfig.q.filters.organizationIdUlid = this.data.organizationId;
			pageConfig.q.filters.medicalPartyType = this.data.nurseStaffData?.idInt;
		}
		return this.labBloodStockWrapperService.getAutoCompleteStaff(this.data.organizationId, pageConfig);
	};

	public collectorValueChanges(staffData: any) {
		this.staffDetail = staffData.data;
	}

	public onDispatchBloods() {
		this.bloodDispatchFormGroup.controls.reserved_id_list.setValue(this.data.dispatchedList);
		this.bloodDispatchFormGroup.markAllAsTouched();
		if (this.bloodDispatchFormGroup.invalid) {
			return;
		}
		this.isSubmitting = true;
		let payload = LabBloodDispatchPayload.mapFromFormModel(
			this.bloodDispatchFormGroup.getRawValue() as LabBloodDispatchFormModal
		);
		payload.collector_staff_id = this.staffDetail.idUlid;
		payload.collector_uuid = this.staffDetail.organizationIdUlid;
		payload = removeEmptyOrNullFromObject(payload);

		this.labBloodReservedWrapperService
			.dispatchBlood(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate("blood_dispatched_successfully", {}, "labBloodBank");
					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
