import { finalize } from "rxjs/operators";
import { RequestPatientDocFormComponent } from "src/app/shared/components/feature/request-patient-doc-dialog/request-patient-doc-form/request-patient-doc-form.component";

import { ChangeDetectorRef, Component, Inject, OnInit, ViewChild, ViewEncapsulation } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordMgmtRequestFormModel } from "@shared/models/forms/medical-record-mgmt-request.form";
import { MedicalRecordMgmtRequestPayload } from "@shared/models/payload/medical-record.payload";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";

@Component({
	selector: "app-request-patient-dialog",
	templateUrl: "./request-patient-doc-dialog.component.html",
	styleUrls: ["./request-patient-doc-dialog.component.scss"],
	encapsulation: ViewEncapsulation.None
})
export class RequestPatientDocDialogComponent extends BaseComponent implements OnInit {
	@ViewChild(RequestPatientDocFormComponent) requestPatientDocFormComponent: RequestPatientDocFormComponent;
	organizationId: string;
	isProcessing = false;
	isEditMode = false;

	newMedicalRecordReq: MedicalRecordViewModel | null;

	constructor(
		private medicalRecordManagementWrapperService: MedicalRecordManagementWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialogRef: MatDialogRef<RequestPatientDocDialogComponent>,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
    @Inject(MAT_DIALOG_DATA)
     public data: {
      isOpdDefault:boolean
    },
	) {
		super();
	}

	ngOnInit() {
		this.getCompanyDetails();
	}

	addRequest() {
		this.requestPatientDocFormComponent.medicalRecordMgmtRequestForm.markAllAsTouched();
		if (this.requestPatientDocFormComponent.medicalRecordMgmtRequestForm.invalid) {
			return;
		}
		this.isEditMode = false;
		this.newMedicalRecordReq = null;
		this.isProcessing = true;
		const formData = this.requestPatientDocFormComponent.medicalRecordMgmtRequestForm
			.value as MedicalRecordMgmtRequestFormModel;

		let payload = MedicalRecordMgmtRequestPayload.mapFromFormModel(formData);
		payload = { ...payload, orgIdUlid: this.organizationId };
		this.medicalRecordManagementWrapperService
			.addMedicalRecordRequest(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isProcessing = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					this.newMedicalRecordReq = Object.assign({}, response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onEditRequest() {
		this.isEditMode = true;
	}

	cancelHandler() {}

	onPrintMedicalInfo() {
		const content = document.getElementById("requestInfo")?.outerHTML;

		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content as string);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}
}
