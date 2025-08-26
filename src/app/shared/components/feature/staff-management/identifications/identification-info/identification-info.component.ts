import { switchMap } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IdentificationBlockComponent } from "@shared/components/feature/staff-management/identifications/identification-block/identification-block.component";
import { RegistrationBlockComponent } from "@shared/components/feature/staff-management/identifications/registration-block/registration-block.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { isValidStaffIdentification } from "@shared/functions/staff-management-utility-function";
import { StaffIdentificationPayload } from "@shared/models/payload/staff.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffIdentificationViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-identification-info",
	templateUrl: "./identification-info.component.html",
	styleUrls: ["./identification-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class IdentificationInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(IdentificationBlockComponent)
	identificationBlockComponent?: IdentificationBlockComponent;
	@ViewChild(RegistrationBlockComponent)
	registrationBlockComponent?: RegistrationBlockComponent;

	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;
	staffIdentification: StaffIdentificationViewModel;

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
				switchMap(response => {
					this.companyDetails = response;
					return this.staffWrapperService.getStaffIdentificationDetails(
						this.companyDetails.idUlid,
						this.staffId as string
					);
				}),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: data => {
					this.staffIdentification = data;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	back() {
		this.navigateToListingWithPageState(this.router, ["../doctor"], {
			relativeTo: this.route
		});
	}

	saveData() {
		const isValidIdentification = isValidStaffIdentification(
			this.identificationBlockComponent?.identificationFormComponent,
			this.registrationBlockComponent?.registrationFormComponent
		);
		if (!isValidIdentification) {
			return;
		}
		this.isSubmitting = true;
		const identification =
			this.identificationBlockComponent?.identificationFormComponent.locallyAddedIdentification || [];
		const registration =
			this.registrationBlockComponent?.registrationFormComponent?.locallyAddedStaffRegistration || [];
		const payload = new StaffIdentificationPayload();
		payload.mapIdentification(identification,	this.identificationBlockComponent?.identificationFormComponent?.deletedIdentifications as string[]);
		payload.mapRegistration(registration,this.registrationBlockComponent?.registrationFormComponent?.deletedRegisterations as string[]);
		this.staffWrapperService
			.addStaffIdentificationDetails(this.companyDetails.idUlid, this.staffId as string, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: () => {
					const message = this.translocoService.translate("Identification updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.router.navigate([`../qualification`], {
						relativeTo: this.route
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
