import { switchMap } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressBlockComponent } from "@shared/components/feature/address-block/address-block.component";
import { RelationContactPersonBlockComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-block.component";
import { StaffBasicInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-form/staff-basic-info-form.component";
import { StaffContactInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-contact-info-form/staff-contact-info-form.component";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { isValidStaffForm } from "@shared/functions/staff-management-utility-function";
import { StaffContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { StaffBasicInfoFormModel } from "@shared/models/forms/staff.form";
import { StaffPayload } from "@shared/models/payload/staff.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-basic-info",
	templateUrl: "./staff-basic-info.component.html",
	styleUrls: ["./staff-basic-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffBasicInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(StaffBasicInfoFormComponent)
	basicInfoFormComponent?: StaffBasicInfoFormComponent;
	@ViewChild(StaffContactInfoFormComponent)
	staffContactInfoFormComponent?: StaffContactInfoFormComponent;
	@ViewChild(AddressBlockComponent)
	addressBlockComponent?: AddressBlockComponent;
	@ViewChild(RelationContactPersonBlockComponent) emergencyContactBlockComponent?: RelationContactPersonBlockComponent;

	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;
	addressEntityEnum = AddressEntityEnum;
	staffBasicInfo?: StaffBasicInfoViewModel;

	isLoading = true;
	isSubmitting = false;
	isMedicalParty = false;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private companyWrapperService: CompanyWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.handleRouteData();
		if (this.staffId) {
			this.loadData();
		} else {
			this.isLoading = false;
			this.setCompanyDetails();
		}
	}

	handleRouteData() {
		this.staffId = this.route.snapshot.paramMap.get("staffId");
		this.staffType = this.route.snapshot.data["staffType"];
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
	}

	setCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => (this.companyDetails = data)
			});
	}

	loadData() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					this.companyDetails = response;
					return this.staffWrapperService.getStaff(this.companyDetails?.idUlid as string, this.staffId as string);
				}),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.staffBasicInfo = response;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addStaff() {
		const isValidStaffBasic = isValidStaffForm(this.basicInfoFormComponent, this.staffContactInfoFormComponent);
		if (!isValidStaffBasic) {
			this.utilityService.scrollToError();
			return;
		}
		this.saveData();
	}

	back() {
		this.navigateToListingWithPageState(this.router, this.staffId ? ["../../.."] : ["../.."], {
			relativeTo: this.route
		});
	}

	saveData() {
		this.isSubmitting = true;

		const formValue = this.basicInfoFormComponent?.basicDetailFormGroup.value as StaffBasicInfoFormModel;
		const basicInfoPayload = StaffPayload.mapFromFormModel(formValue, this.isMedicalParty);
		/* map contact information payload */
		const contactPersonInfo = this.staffContactInfoFormComponent?.staffContactFormGroup
			?.value as StaffContactPersonFormModel;
		const addedPhoneNumbers = this.staffContactInfoFormComponent?.locallyAddedContacts || [];
		const addedSocialMedia = this.staffContactInfoFormComponent?.locallyAddedSocialMedia || [];
		basicInfoPayload.mapContactDetails(contactPersonInfo, addedPhoneNumbers, addedSocialMedia);

		/* map emergency contact payload */
		const emergencyContactInfo =
			this.emergencyContactBlockComponent?.relationContactPersonFormComponent.locallyAddedRelationContactPerson || [];
		const deletedEmergencyContactInfo =
			this.emergencyContactBlockComponent?.relationContactPersonFormComponent.deletedContacts || [];
		basicInfoPayload.mapEmergencyContactDetails(emergencyContactInfo, deletedEmergencyContactInfo);

		/* map address payload */
		const addresses = this.addressBlockComponent?.addressFormComponent?.locallyAddedAddresses || [];
		const deletedAddresses = this.addressBlockComponent?.addressFormComponent?.deletedAddresses || [];
		basicInfoPayload.mapAddresses(addresses, deletedAddresses);

		this.staffWrapperService
			.addStaff(this.companyDetails.idUlid, basicInfoPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.staffId
						? this.translocoService.translate("Staff updated successfully", {}, "shared")
						: this.translocoService.translate("Staff added successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.router.navigate(
						this.staffId ? [`../identification`] : [`../../edit/${response.idUlid}/identification`],
						{
							relativeTo: this.route
						}
					);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
