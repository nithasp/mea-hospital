import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressBlockComponent } from "@shared/components/feature/address-block/address-block.component";
import { ContactPersonBlockComponent } from "@shared/components/feature/contact-person-block/contact-person-block.component";
import { DepartmentSpecialityBlockComponent } from "@shared/components/feature/department-speciality-block/department-speciality-block.component";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { ContactPersonEntityEnum } from "@shared/enums/contact-person-entity.enum";
import { DepartmentSpecialityEntityEnum } from "@shared/enums/department-speciality-entity-enum";
import { isValidHospitalClinic } from "@shared/functions/corp-setup-utility.functions";
import { ClinicBasicDetailFormModel } from "@shared/models/forms/clinic.form";
import { ClinicPayload } from "@shared/models/payload/clinic.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";

import { ClinicBasicInfoFormComponent } from "../clinic-basic-info-form/clinic-basic-info-form.component";

@Component({
	selector: "app-add-clinic",
	templateUrl: "./add-clinic.component.html",
	styleUrls: ["./add-clinic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class AddClinicComponent extends BaseComponent implements OnInit {
	@ViewChild(ClinicBasicInfoFormComponent)
	basicInfoFormComponent?: ClinicBasicInfoFormComponent;
	@ViewChild(ContactPersonBlockComponent)
	contactPersonBlockComponent?: ContactPersonBlockComponent;
	@ViewChild(AddressBlockComponent)
	addressBlockComponent?: AddressBlockComponent;
	@ViewChild(DepartmentSpecialityBlockComponent)
	departmentSpecialityBlockComponent?: DepartmentSpecialityBlockComponent;

	contactPersonEntityEnum = ContactPersonEntityEnum;
	addressEntityEnum = AddressEntityEnum;
	departmentSpecialityEntityEnum = DepartmentSpecialityEntityEnum;

	isSubmitting = false;
	companyDetails: CompanyViewModel;

	constructor(
		private companyWrapperService: CompanyWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private departmentSpecialityWrapperService: DepartmentSpecialityWrapperService,
		private progressStatusWrapperService: ProgressStatusWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.setCompanyDetails();
	}

	setCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => (this.companyDetails = data)
			});
	}

	back() {
		this.navigateToListingWithPageState(this.router, [".."], {
			relativeTo: this.route
		});
	}

	addClinic() {
		const isValid = isValidHospitalClinic(
			this.basicInfoFormComponent?.basicDetailFormGroup,
			this.addressBlockComponent?.addressFormComponent,
			this.contactPersonBlockComponent?.contactPersonFormComponent,
			this.departmentSpecialityBlockComponent?.departmentSpecialityFormComponent
		);
		if (!isValid) {
			this.utilityService.scrollToError();
			return;
		}

		this.saveData();
	}

	private saveData() {
		this.isSubmitting = true;

		const clinicInfo = this.basicInfoFormComponent?.basicDetailFormGroup.value as ClinicBasicDetailFormModel;
		const addresses = this.addressBlockComponent?.addressFormComponent?.locallyAddedAddresses || [];
		const contactPersons =
			this.contactPersonBlockComponent?.contactPersonFormComponent?.locallyAddedContactPersons || [];
		const specialities =
			this.departmentSpecialityBlockComponent?.departmentSpecialityFormComponent?.locallyAddedSpecialities || [];

		const clinicPayload = ClinicPayload.mapFromFormModel(clinicInfo);
		clinicPayload.mapAddresses(addresses);
		clinicPayload.mapContactPersons(contactPersons);
		clinicPayload.mapSpecialities(specialities);

		this.clinicWrapperService
			.addClinic(clinicPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: () => {
					const message = this.translocoService.translate("Clinic added successfully", {}, "corpSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.back();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
