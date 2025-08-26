import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	CompanyHISInstallationDetailForm,
	CompanyHISInstallationDetailFormModel
} from "@shared/models/forms/company.form";
import { CompanyPayload } from "@shared/models/payload/company.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";

@Component({
	selector: "app-company-his-installation-modal",
	templateUrl: "./company-his-installation-modal.component.html",
	styleUrls: ["./company-his-installation-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class CompanyHisInstallationModalComponent extends BaseComponent implements OnInit {
	hisInstallationDetailFormGroup: FormGroup<CompanyHISInstallationDetailForm>;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private companyWrapperService: CompanyWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<CompanyHisInstallationModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			companyDetails: CompanyViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.hisInstallationDetailFormGroup = this.fb.group<CompanyHISInstallationDetailForm>(
			new CompanyHISInstallationDetailForm()
		);
		if (this.data.companyDetails) {
			this.hisInstallationDetailFormGroup.patchValue(
				CompanyHISInstallationDetailFormModel.mapFromViewModel(this.data.companyDetails.hisInstallationDetail)
			);
			this.formService.setInitialFormValue(this.hisInstallationDetailFormGroup.value);
		}
	}

	updateHISInstallationDetails() {
		this.hisInstallationDetailFormGroup.markAllAsTouched();
		if (
			this.hisInstallationDetailFormGroup.invalid ||
			(this.data && this.formService.compareValues(this.hisInstallationDetailFormGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = CompanyPayload.mapFromViewModel(this.data.companyDetails);
		payload.mapHISInstallationDetails(
			this.hisInstallationDetailFormGroup.value as CompanyHISInstallationDetailFormModel
		);
		this.companyWrapperService
			.addUpdateCompanyInfo(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.data.companyDetails?.hisInstallationDetail?.id
						? this.translocoService.translate("Details updated successfully", {}, "corpSetup")
						: this.translocoService.translate("Details added successfully", {}, "corpSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
