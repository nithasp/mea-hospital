import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DepartmentSpecialityFormComponent } from "@shared/components/feature/department-speciality-block/department-speciality-form/department-speciality-form.component";
import { DepartmentSpecialityEntityEnum } from "@shared/enums/department-speciality-entity-enum";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";

@Component({
	selector: "app-department-speciality-form-modal",
	templateUrl: "./department-speciality-form-modal.component.html",
	styleUrls: ["./department-speciality-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DepartmentSpecialityFormModalComponent extends BaseComponent {
	@ViewChild(DepartmentSpecialityFormComponent)
	departmentSpecialityFormComponent?: DepartmentSpecialityFormComponent;

	isSaving = false;

	constructor(
		private departmentSpecialityWrapperService: DepartmentSpecialityWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<DepartmentSpecialityFormModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			departmentSpecialityEntity: DepartmentSpecialityEntityEnum;
			selectedSpeciality: SpecialityViewModel;
			savedSpecialities: SpecialityViewModel[];
			saveSpecialityFn: (
				specialityFormData: SpecialityFormModel
			) => Observable<HospitalViewModel | ClinicViewModel | CompanyViewModel>;
		}
	) {
		super();
	}

	saveSpeciality() {
		this.departmentSpecialityFormComponent?.specialityFormGroup?.markAllAsTouched();
		if (this.departmentSpecialityFormComponent?.specialityFormGroup?.invalid) {
			return;
		}
		if (
			this.data.isEditMode &&
			this.formService.compareValues(
				this.departmentSpecialityFormComponent?.specialityFormGroup.value,
				this.matDialogRef
			)
		) {
			return;
		}
		this.isSaving = true;
		const formData = this.departmentSpecialityFormComponent?.specialityFormGroup.value as SpecialityFormModel;
		this.data
			.saveSpecialityFn(formData)
			.pipe(
				finalize(() => (this.isSaving = false)),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					const message = this.data.isEditMode
						? this.translocoService.translate("Speciality/Subspeciality updated successfully", {}, "shared")
						: this.translocoService.translate("Speciality/Subspeciality added successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
