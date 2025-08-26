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
import { HospitalBasicDetailFormModel } from "@shared/models/forms/hospital.form";
import { HospitalPayload } from "@shared/models/payload/hospital.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";

import { HospitalBasicInfoFormComponent } from "../hospital-basic-info-form/hospital-basic-info-form.component";
import { HospitalAutoChargeFormComponent } from "../hospital-auto-charge-form/hospital-auto-charge-form.component";

@Component({
	selector: "app-add-hospital",
	templateUrl: "./add-hospital.component.html",
	styleUrls: ["./add-hospital.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class AddHospitalComponent extends BaseComponent implements OnInit {
	@ViewChild(HospitalBasicInfoFormComponent)
	basicInfoFormComponent?: HospitalBasicInfoFormComponent;
	@ViewChild(ContactPersonBlockComponent)
	contactPersonBlockComponent?: ContactPersonBlockComponent;
	@ViewChild(AddressBlockComponent)
	addressBlockComponent?: AddressBlockComponent;
	@ViewChild(DepartmentSpecialityBlockComponent)
	departmentSpecialityBlockComponent?: DepartmentSpecialityBlockComponent;
  @ViewChild(HospitalAutoChargeFormComponent)
	hospitalAutoChargeFormComponent?: HospitalAutoChargeFormComponent;

	contactPersonEntityEnum = ContactPersonEntityEnum;
	addressEntityEnum = AddressEntityEnum;
	departmentSpecialityEntityEnum = DepartmentSpecialityEntityEnum;

	isSubmitting = false;
	companyDetails: CompanyViewModel;

	constructor(
		private companyWrapperService: CompanyWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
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

	addHospital() {

    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.controls.hospitalId.setErrors(null);
    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.controls.hospitalType.setErrors(null);
    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.controls.englishName.setErrors(null);
    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.controls.thaiName.setErrors(null);
    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.controls.regNo.setErrors(null);
    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.controls.email.setErrors(null);
    this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.updateValueAndValidity();

		const isValid = isValidHospitalClinic(
			this.basicInfoFormComponent?.basicDetailFormGroup,
			this.addressBlockComponent?.addressFormComponent,
			this.contactPersonBlockComponent?.contactPersonFormComponent,
			this.departmentSpecialityBlockComponent?.departmentSpecialityFormComponent,
      this.hospitalAutoChargeFormComponent?.autoChargeFormGroup
		);
		if (!isValid) {
			this.utilityService.scrollToError();
			return;
		}
		this.saveData();
	}

	private saveData() {
		this.isSubmitting = true;

		const hospitalInfo = this.basicInfoFormComponent?.basicDetailFormGroup.value as HospitalBasicDetailFormModel;
		const addresses = this.addressBlockComponent?.addressFormComponent?.locallyAddedAddresses || [];
		const contactPersons =
			this.contactPersonBlockComponent?.contactPersonFormComponent?.locallyAddedContactPersons || [];
		const specialities =
			this.departmentSpecialityBlockComponent?.departmentSpecialityFormComponent?.locallyAddedSpecialities || [];

		const hospitalPayload = HospitalPayload.mapFromFormModel(hospitalInfo);
		hospitalPayload.mapAddresses(addresses);
		hospitalPayload.mapContactPersons(contactPersons);
		hospitalPayload.mapSpecialities(specialities);

		this.hospitalWrapperService
			.addHospital(hospitalPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: () => {
					const message = this.translocoService.translate("Hospital added successfully", {}, "corpSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.back();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
