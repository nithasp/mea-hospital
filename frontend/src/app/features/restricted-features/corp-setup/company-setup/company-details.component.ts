import { finalize } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { CompanyFacilityEnum } from "@shared/enums/company-facility.enum";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { ContactPersonEntityEnum } from "@shared/enums/contact-person-entity.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { base64ToUrl, getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { CompanyPayload } from "@shared/models/payload/company.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";

import { CompanyBasicInfoModalComponent } from "./company-basic-info-modal/company-basic-info-modal.component";
import { CompanyHisInstallationModalComponent } from "./company-his-installation-modal/company-his-installation-modal.component";
import { CompanySiteDetailsModalComponent } from "./company-site-details-modal/company-site-details-modal.component";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-company-details",
	templateUrl: "./company-details.component.html",
	styleUrls: ["./company-details.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class CompanyDetailsComponent extends BaseComponent implements OnInit {
	isLoading = true;
	companyDetails?: CompanyViewModel;

	contactPersonEntityEnum = ContactPersonEntityEnum;
	addressEntityEnum = AddressEntityEnum;
	companyFacilityEnum = CompanyFacilityEnum;

	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_COMPANY_DETAILS);

	isDeleting: boolean = false;

	constructor(
		private authenticationService: AuthenticationService,
		private companyWrapperService: CompanyWrapperService,
		private concurrencyService: ConcurrencyService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
    private sharedWrapperService : SharedWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.checkPermissions();
		this.handleConcurrency();
		this.loadCompanyDetails();
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].COMPANY as string
		);
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_COMPANY_BASIC_INFO,
					refreshDataHandler: this.loadCompanyDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_COMPANY_ADDRESS,
					refreshDataHandler: this.loadCompanyDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_COMPANY_CONTACT_PERSON,
					refreshDataHandler: this.loadCompanyDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_COMPANY_HIS_INSTALLATION_INFO,
					refreshDataHandler: this.loadCompanyDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_COMPANY_SITE_INFO,
					refreshDataHandler: this.loadCompanyDetails.bind(this)
				}
			],
			this.unsubscribe$
		);
	}

	loadCompanyDetails() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails(true)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: company => {
					this.companyDetails = company;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openBasicInfoModal() {
		this.matDialog
			.open(CompanyBasicInfoModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					viewData: this.companyDetails
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: CompanyViewModel) => {
					if (data) {
						this.companyDetails = data;
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	openHISInstallationModal() {
		this.matDialog
			.open(CompanyHisInstallationModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					companyDetails: this.companyDetails
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: CompanyViewModel) => {
					if (response) {
						this.companyDetails = response;
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	openSiteDetailModal() {
		this.matDialog
			.open(CompanySiteDetailsModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					companyDetails: this.companyDetails
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: CompanyViewModel) => {
					if (response) {
						this.companyDetails = response;
						this.setLatestUpdatedAtInfo();
					}
				}
			});
	}

	dataUpdated(data: CompanyViewModel | HospitalViewModel | ClinicViewModel) {
		this.companyDetails = data as CompanyViewModel;
		this.setLatestUpdatedAtInfo();
	}

	setLatestUpdatedAtInfo() {
		let updatedInfo: ConcurrencyRequest[] = [];
		if (this.companyDetails) {
			updatedInfo = updatedInfo.concat(
				...this.companyDetails.addresses,
				...this.companyDetails.contactPersons,
				this.companyDetails.siteDetails,
				this.companyDetails.hisInstallationDetail,
				this.companyDetails
			);
		}
		this.setUpdatedAtInfo(updatedInfo);
	}

	saveContactPersonFn = (formData: ContactPersonFormModel) => {
		const payload = CompanyPayload.mapFromViewModel(this.companyDetails as CompanyViewModel);
		payload.mapContactPersons([formData]);
		return this.companyWrapperService.addUpdateCompanyInfo(payload);
	};

	deleteContactPersonFn(contactPersonId: string) {
		this.isDeleting = true;
		const payload = CompanyPayload.mapFromViewModel(this.companyDetails as CompanyViewModel);
		payload.deleteContactPerson(contactPersonId);
		this.companyAddUpdateCallFun(payload);
	}

	updateContactData(contactPersonId: string) {
		if (this.companyDetails) {
			this.companyDetails.contactPersons = this.companyDetails.contactPersons.filter(
				item => item.id !== contactPersonId
			);
		}
	}

	saveAddressFn = (formData: AddressFormModel) => {
		const payload = CompanyPayload.mapFromViewModel(this.companyDetails as CompanyViewModel);
		payload.mapAddresses([formData]);
		return this.companyWrapperService.addUpdateCompanyInfo(payload);
	};

	deleteAddressFn(addressId: string) {
		this.isDeleting = true;
		const payload = CompanyPayload.mapFromViewModel(this.companyDetails as CompanyViewModel);
		payload.deleteAddress(addressId);
		this.companyAddUpdateCallFun(payload);
	}

	private companyAddUpdateCallFun(payload: CompanyPayload) {
		this.companyWrapperService
			.addUpdateCompanyInfo(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isDeleting = false;
				})
			)
			.subscribe({
				next: response => {
					if (response) {
						this.dataUpdated(response);
					}
				}
			});
	}
}
