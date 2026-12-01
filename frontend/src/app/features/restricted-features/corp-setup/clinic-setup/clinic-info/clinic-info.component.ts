import { BehaviorSubject } from "rxjs";
import { filter, finalize, switchMap } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { ContactPersonEntityEnum } from "@shared/enums/contact-person-entity.enum";
import { DepartmentSpecialityEntityEnum } from "@shared/enums/department-speciality-entity-enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ClinicPayload } from "@shared/models/payload/clinic.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";

import { ClinicInfoModalComponent } from "./clinic-info-modal/clinic-info-modal.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-clinic-info",
	templateUrl: "./clinic-info.component.html",
	styleUrls: ["./clinic-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class ClinicInfoComponent extends BaseComponent implements OnInit {
	isLoading = true;
	clinicDetails?: ClinicViewModel;
	companyDetails?: CompanyViewModel;
  statusEnum = StatusEnum;

	clinicId: string | null = null;

	contactPersonEntityEnum = ContactPersonEntityEnum;
	addressEntityEnum = AddressEntityEnum;
	departmentSpecialityEntityEnum = DepartmentSpecialityEntityEnum;
	translationLanguageEnum = TranslationLanguageEnum;

	hasWriteAccess = false;
	activeLang = TranslationLanguageEnum.ENGLISH;

	buildingCount$ = new BehaviorSubject<number>(0);
	departmentCount$ = new BehaviorSubject<number>(0);
	isDeleting: boolean = false;

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private clinicWrapperService: ClinicWrapperService,
		private concurrencyService: ConcurrencyService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private departmentWrapperService: DepartmentWrapperService,
		private buildingWrapperService: BuildingWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.handleConcurrency();
		this.checkPermissions();
		this.loadClinicDetails();
		this.handleLanguageChange();
		this.loadCountDetails();
	}

	loadCountDetails() {
		const departmentFilterConfig: ICommonFilters = {
			q: { filters: { parentMsoIdUlid: <string>this.clinicId } }
		};
		this.departmentWrapperService
			.getDepartmentCount(departmentFilterConfig)
			.pipe(filter(count => count !== this.departmentCount$.value))
			.subscribe({
				next: count => {
					this.departmentCount$.next(count);
				}
			});
		this.buildingWrapperService
			.getBuildingsCount(<string>this.clinicId)
			.pipe(filter(count => count !== this.buildingCount$.value))
			.subscribe({
				next: count => {
					this.buildingCount$.next(count);
				}
			});
	}

	handleParams() {
		this.clinicId = this.route.parent?.snapshot.paramMap.get("clinicId") || null;
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_BASIC_INFO,
					refreshDataHandler: this.loadClinicDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_CONTACT_PERSON,
					refreshDataHandler: this.loadClinicDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_ADDRESS,
					refreshDataHandler: this.loadClinicDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_SPECIALITY,
					refreshDataHandler: this.loadClinicDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_SPECIALTY_STATUS,
					refreshDataHandler: this.loadClinicDetails.bind(this)
				}
			],
			this.unsubscribe$
		);
	}

	handleLanguageChange() {
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => (this.activeLang = lang as TranslationLanguageEnum)
		});
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC as string
		);
	}

	loadClinicDetails() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(companyDetails => {
					this.companyDetails = companyDetails;
					return this.clinicWrapperService.getClinic(this.clinicId as string);
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.dataUpdated(response);
					this.setCompanyDetails();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openBasicInfoModal() {
		if (this.clinicDetails) {
			this.clinicDetails.companyId = this.companyDetails?.idUlid as string;
			this.clinicDetails.companyName =
				this.activeLang === TranslationLanguageEnum.ENGLISH
					? (this.companyDetails?.title as string)
					: (this.companyDetails?.thaiTitle as string);
		}
		const dialogRef = this.matDialog.open(ClinicInfoModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				viewData: this.clinicDetails
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (data) {
						this.dataUpdated(data);
					}
				}
			});
	}

	dataUpdated(data: CompanyViewModel | HospitalViewModel | ClinicViewModel) {
		this.clinicDetails = data as ClinicViewModel;
		this.setLatestUpdatedAtInfo();
	}

	setLatestUpdatedAtInfo() {
		let updatedInfo: ConcurrencyRequest[] = [];
		if (this.clinicDetails) {
			updatedInfo = updatedInfo.concat(
				...this.clinicDetails.addresses,
				...this.clinicDetails.contactPersons,
				...this.clinicDetails.specialities,
				this.clinicDetails
			);
		}
		this.setUpdatedAtInfo(updatedInfo);
	}

	saveContactPersonFn = (formData: ContactPersonFormModel) => {
		const payload = ClinicPayload.mapFromViewModel(this.clinicDetails as ClinicViewModel);
		payload.mapContactPersons([formData]);
		return this.clinicWrapperService.addClinic(payload);
	};

	deleteContactPersonFn(contactPersonId: string) {
		const payload = ClinicPayload.mapFromViewModel(this.clinicDetails as ClinicViewModel);
		payload.deleteContactPerson(contactPersonId);
		this.clinicAddUpdateCall(payload);
	}

	saveAddressFn = (formData: AddressFormModel) => {
		const payload = ClinicPayload.mapFromViewModel(this.clinicDetails as ClinicViewModel);
		payload.mapAddresses([formData]);
		return this.clinicWrapperService.addClinic(payload);
	};

	deleteAddressFn(addressId: string) {
		const payload = ClinicPayload.mapFromViewModel(this.clinicDetails as ClinicViewModel);
		payload.deleteAddress(addressId);
		this.clinicAddUpdateCall(payload);
	}

	saveSpecialityFn = (formData: SpecialityFormModel) => {
		const payload = ClinicPayload.mapFromViewModel(this.clinicDetails as ClinicViewModel);
		payload.mapSpecialities([formData]);
		return this.clinicWrapperService.addClinic(payload);
	};

	deleteSpecialityFn(specialityId: string) {
		const payload = ClinicPayload.mapFromViewModel(this.clinicDetails as ClinicViewModel);
		payload.deleteSpeciality(specialityId);
		this.clinicAddUpdateCall(payload);
	}

	private setCompanyDetails() {
		if (this.clinicDetails) {
			this.clinicDetails.companyName = this.companyDetails?.title as string;
			this.clinicDetails.companyId = this.companyDetails?.idUlid as string;
		}
	}

	private clinicAddUpdateCall(payload: ClinicPayload) {
		this.isDeleting = true;
		this.clinicWrapperService
			.addClinic(payload)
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
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(this.utilityService.getFirstErrorMessage(err));
				}
			});
	}
}
