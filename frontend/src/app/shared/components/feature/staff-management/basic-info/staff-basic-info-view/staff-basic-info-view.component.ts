import { finalize, switchMap } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffAddressFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-address-form-modal/staff-address-form-modal.component";
import { StaffBasicInfoFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-basic-info-form-modal/staff-basic-info-form-modal.component";
import { StaffContactInfoFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-contact-info-form-modal/staff-contact-info-form-modal.component";
import { StaffRelativeContactPersonFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-relative-contact-person-form-modal/staff-relative-contact-person-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { StaffPayload } from "@shared/models/payload/staff.payload";
import { AddressViewModel } from "@shared/models/view/address.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { ContactTypeViewModel } from "@shared/models/view/contact-type.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-basic-info-view",
	templateUrl: "./staff-basic-info-view.component.html",
	styleUrls: ["./staff-basic-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffBasicInfoViewComponent extends BaseComponent implements OnInit {
	isLoading = true;
	companyDetails?: CompanyViewModel;
	staffBasicInfo: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;

	staffId: string | null = null;
	staffType: StaffTypeEnum;

	hasWriteAccess = false;

	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	isDeleting: boolean = false;
	isMedicalParty = false;
	protected readonly StaffTypeEnum = StaffTypeEnum;

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private concurrencyService: ConcurrencyService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private dialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.handleRouteData();
		this.handleConcurrency();
		this.checkPermissions();
		this.loadData();
	}

	handleParams() {
		this.staffId = this.route.snapshot.paramMap.get("staffId") || null;
	}

	handleRouteData() {
		this.staffType = this.route.snapshot.data["staffType"];
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_STAFF_BASIC_INFO,
					refreshDataHandler: this.loadData.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_STAFF_CONTACT_DETAILS,
					refreshDataHandler: this.loadData.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_STAFF_ADDRESS,
					refreshDataHandler: this.loadData.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_STAFF_RELATIVE_CONTACT_DETAILS,
					refreshDataHandler: this.loadData.bind(this)
				}
			],
			this.unsubscribe$
		);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(this.route.snapshot.data["writeAccessKey"]);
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
				})
			)
			.subscribe({
				next: response => {
					this.staffBasicInfo = response;
					this.setLatestUpdatedAtInfo();
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openBasicInfoModal() {
		const dialogRef = this.dialog
			.open(StaffBasicInfoFormModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					staffData: this.staffBasicInfo,
					staffType: this.staffType,
					organizationId: this.companyDetails?.idUlid
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffBasicInfoViewModel) => {
					if (data) {
						this.staffBasicInfo = { ...data };
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	openContactInfoModal() {
		this.dialog
			.open(StaffContactInfoFormModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					staffData: this.staffBasicInfo,
					organizationId: this.companyDetails?.idUlid
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffBasicInfoViewModel) => {
					if (data) {
						this.staffBasicInfo = data;
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	openAddressModal(isEditMode: boolean, index?: number, addressData?: AddressViewModel) {
		this.dialog
			.open(StaffAddressFormModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					isEditMode: isEditMode,
					addressData: addressData,
					staffData: this.staffBasicInfo,
					organizationId: this.companyDetails?.idUlid
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffBasicInfoViewModel) => {
					if (data) {
						this.staffBasicInfo = data;
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	deleteEmergencyContact(index: number, emergencyContact: RelativeContactPersonViewModel) {
		const basicInfo = StaffPayload.mapFromViewModel(this.staffBasicInfo);
		if (emergencyContact) {
			basicInfo.mapEmergencyContactDetails([], [emergencyContact.relatedPersonIdUlid]);
			this.staffBasicInfoAddUpdateCallFun(basicInfo);
		}
	}

	deleteAddress(index: number, address: AddressViewModel) {
		const basicInfo = StaffPayload.mapFromViewModel(this.staffBasicInfo);
		if (address) {
			basicInfo.mapAddresses([], [address.id]);
			this.staffBasicInfoAddUpdateCallFun(basicInfo, false);
		}
	}

	private setLatestUpdatedAtInfo() {
		if (!this.staffBasicInfo) {
			return;
		}
		const info: (StaffBasicInfoViewModel | ContactTypeViewModel | RelativeContactPersonViewModel | AddressViewModel)[] =
			[
				this.staffBasicInfo,
				...this.staffBasicInfo.contactDetails.phoneNumbers,
				...this.staffBasicInfo.contactDetails.socialMediaDetails,
				...this.staffBasicInfo.emergencyContactDetails,
				...this.staffBasicInfo.addresses
			];
		this.setUpdatedAtInfo(info);
	}

	openRelativeContactPersonDetailModel(
		isEditMode: boolean,
		index?: number,
		relativeContactPerson?: RelativeContactPersonViewModel
	) {
		this.dialog
			.open(StaffRelativeContactPersonFormModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					isEditMode: isEditMode,
					relativeContactPersonData: relativeContactPerson,
					staffData: this.staffBasicInfo,
					organizationId: this.companyDetails?.idUlid
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffBasicInfoViewModel) => {
					if (data) {
						this.staffBasicInfo = data;
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	private staffBasicInfoAddUpdateCallFun(basicInfoPayload: StaffPayload, isEmergencyContact: boolean = true) {
		this.staffWrapperService
			.addStaff(this.companyDetails?.idUlid as string, basicInfoPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDeleting = false))
			)
			.subscribe({
				next: response => {
					this.staffBasicInfo = response;
					this.setLatestUpdatedAtInfo();
					const message = isEmergencyContact
						? this.translocoService.translate("Staff emergency contact detail deleted successfully", {}, "shared")
						: this.translocoService.translate("Staff address detail deleted successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
