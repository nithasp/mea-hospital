import { switchMap } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CertificateBlockComponent } from "@shared/components/feature/staff-management/qualifications/certificate-block/certificate-block.component";
import { QualificationBlockComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-block.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { QualificationFormModel } from "@shared/models/forms/qualification.form";
import { StaffQualificationPayload } from "@shared/models/payload/staff.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffQualificationViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-qualification-info",
	templateUrl: "./qualification-info.component.html",
	styleUrls: ["./qualification-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QualificationInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(QualificationBlockComponent)
	qualificationBlockComponent?: QualificationBlockComponent;
	@ViewChild(CertificateBlockComponent)
	certificateBlockComponent?: CertificateBlockComponent;

	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;
	staffQualificationData?: StaffQualificationViewModel;
	isLoading = true;

	isSubmitting = false;

	constructor(
		private route: ActivatedRoute,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router
	) {
		super();
	}

	ngOnInit() {
		this.handleRouteData();
		this.loadData();
	}

	handleRouteData() {
		this.staffId = this.route.snapshot.paramMap.get("staffId");
		this.staffType = this.route.snapshot.data["staffType"];
	}

	loadData() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(data => {
					this.companyDetails = data;
					return this.staffWrapperService.getStaffQualificationDetails(
						this.companyDetails?.idUlid,
						this.staffId as string
					);
				}),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: data => {
					this.staffQualificationData = data;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	saveData() {
		// const isValidQualification = isValidStaffQualifications(
		// 	this.qualificationBlockComponent?.qualificationFormComponent,
		// 	this.certificateBlockComponent?.certificateFormComponent
		// );
		// if (!isValidQualification) {
		// 	this.utilityService.scrollToError();
		// 	return;
		// }
		this.addData();
	}

	addData() {
		this.isSubmitting = true;

		const payload = new StaffQualificationPayload();
		payload.mapQualification(
			this.qualificationBlockComponent?.qualificationFormComponent
				?.locallyAddedQualifications as QualificationFormModel[],
			this.qualificationBlockComponent?.qualificationFormComponent?.deletedQualifications as number[]
		);
		payload.mapCertificates(
			this.certificateBlockComponent?.certificateFormComponent?.locallyAddedCertificates as CertificateFormModel[],
			this.certificateBlockComponent?.certificateFormComponent?.deletedCertificates as string[]
		);

		this.staffWrapperService
			.addStaffQualificationDetails(this.companyDetails.idUlid, this.staffId as string, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: () => {
					const message = this.translocoService.translate("Qualification updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.router.navigate([`../assign`], { relativeTo: this.route });
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
