import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CertificateFormComponent } from "@shared/components/feature/staff-management/qualifications/certificate-block/certificate-form/certificate-form.component";
import { isValidCertificate } from "@shared/functions/staff-management-utility-function";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { StaffQualificationPayload } from "@shared/models/payload/staff.payload";
import { CertificateViewModel } from "@shared/models/view/certificate.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-certificate-form-modal",
	templateUrl: "./certificate-form-modal.component.html",
	styleUrls: ["./certificate-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class CertificateFormModalComponent extends BaseComponent {
	@ViewChild(CertificateFormComponent)
	certificateFormComponent?: CertificateFormComponent;

	isSaving = false;

	constructor(
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<CertificateFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			showAddMoreOption: boolean;
			organizationId: string;
			staffId: string;
			selectedCertificate: CertificateViewModel;
			isPopupView: boolean;
			staffQualificationId: string;
		}
	) {
		super();
	}

	saveCertificate() {
		if (
			!this.data.showAddMoreOption &&
			this.formService.compareValues(this.certificateFormComponent?.certificateFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		if (this.data.showAddMoreOption) {
			const isValidCertificates = isValidCertificate(this.certificateFormComponent);
			if (!isValidCertificates) {
				return;
			}
		}
		this.addCertificateData();
	}

	addCertificateData() {
		this.isSaving = true;
		const payload = new StaffQualificationPayload();
		payload.idUlid = this.data.staffQualificationId;
		if (this.data.showAddMoreOption) {
			payload.mapCertificates(this.certificateFormComponent?.locallyAddedCertificates as CertificateFormModel[], []);
		} else {
			payload.mapCertificates([this.certificateFormComponent?.certificateFormGroup.value as CertificateFormModel], []);
		}
		this.staffWrapperService
			.addStaffQualificationDetails(this.data.organizationId, this.data.staffId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: response => {
					const message = this.data.showAddMoreOption
						? this.translocoService.translate("Certificates added successfully", {}, "shared")
						: this.translocoService.translate("Certificates updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
