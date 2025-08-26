import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffAssignInfoFormComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-info-form/staff-assign-info-form.component";
import { isValidStaffPosition } from "@shared/functions/staff-management-utility-function";
import { StaffAssignFormModel } from "@shared/models/forms/staff.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { IStaffAssignType } from "@shared/models/interfaces/http/IStaff";
import { StaffAssignPayload } from "@shared/models/payload/staff.payload";
import { StaffAssignViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";

@Component({
	selector: "app-staff-assign-form-modal",
	templateUrl: "./staff-assign-form-modal.component.html",
	styleUrls: ["./staff-assign-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffAssignFormModalComponent extends BaseComponent implements OnInit {
	@ViewChild(StaffAssignInfoFormComponent)
	staffAssignInfoFormComponent?: StaffAssignInfoFormComponent;

	isSaving = false;
	currentCompanyDetail: any;
	msoTypeEnum = MsoTypeEnum;

	constructor(
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<StaffAssignFormModalComponent>,
		private formService: FormService,
		private departmentWrapperService: DepartmentWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			showAddMore: boolean;
			isEditMode: boolean;
			organizationId: string;
			staffId: string;
			selectedStaffAssign: StaffAssignViewModel;
			isPopupView: boolean;
			medicalPartyTypeId: number;
			staffTypeId: number;
			isMedicalParty: boolean;
			savedStaffAssign: StaffAssignViewModel[];
		}
	) {
		super();
	}

  ngOnInit() {
		this.getCompanyDetail();
	}

  getCompanyDetail(){

    this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => {
        if(company && company.length) this.currentCompanyDetail = company[0];
      }});
  }

	saveStaffPosition() {
		const isValidAssign = isValidStaffPosition(this.staffAssignInfoFormComponent);
		if (!isValidAssign) {
			return;
		}
		const payload: IDeletableEntity<StaffAssignPayload, string> = { items: [], deletedItems: [] };
		if (!this.data.isEditMode) {
			payload.items = [
				StaffAssignPayload.mapFromFormModel(
					this.staffAssignInfoFormComponent?.staffAssignFormGroup.value as StaffAssignFormModel
				)
			];

      let parentMsoTypeValue = this.staffAssignInfoFormComponent?.staffAssignFormGroup.value.parentMsoTypeValue
      if(parentMsoTypeValue === this.msoTypeEnum.COMPANY && this.currentCompanyDetail) payload.items[0].msoIdUlid = this.currentCompanyDetail?.idUlid;
		} else {
			if (
				this.formService.compareValues(this.staffAssignInfoFormComponent?.staffAssignFormGroup.value, this.matDialogRef)
			) {
				return;
			}
			const formGroupControlRef = this.staffAssignInfoFormComponent?.staffAssignFormGroup.controls;
			this.setDeleteItems(
				formGroupControlRef?.affiliation.value as string[],
				this.data.selectedStaffAssign.affiliation,
				formGroupControlRef?.deletedAffiliations
			);
			this.setDeleteItems(
				formGroupControlRef?.position.value as string[],
				this.data.selectedStaffAssign.position,
				formGroupControlRef?.deletedPosition
			);
			this.setDeleteItems(
				formGroupControlRef?.specializations.value as string[],
				this.data.selectedStaffAssign.specialization,
				formGroupControlRef?.deletedSpecializations
			);
			this.setDeleteItems(
				formGroupControlRef?.level.value as string[],
				this.data.selectedStaffAssign.level,
				formGroupControlRef?.deletedLevels
			);
			const formValue = this.staffAssignInfoFormComponent?.staffAssignFormGroup.value as StaffAssignFormModel;

			formValue.deletedDepartments =
				this.data.selectedStaffAssign?.departments
					?.filter(dept => !formValue.departments?.includes(dept.idUlid))
					.map(dept => dept.idUlid) || [];
			payload.items = [StaffAssignPayload.mapFromFormModel(formValue)];
		}
		this.isSaving = true;
		this.staffWrapperService
			.addStaffAssignDetails(this.data.organizationId, this.data.staffId as string, payload)
			.pipe(finalize(() => (this.isSaving = false)))
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Staff position updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setDeleteItems(
		selectedValues: Array<string>,
		originalValue: Array<IStaffAssignType>,
		deleteControl: FormControl<string[]> | undefined
	) {
		const data = originalValue.reduce((curr: Array<string>, val) => {
			if (!selectedValues.includes(val.idUlid)) {
				curr.push(val.idUlid);
			}
			return curr;
		}, []);
		deleteControl?.patchValue(data);
	}
}
