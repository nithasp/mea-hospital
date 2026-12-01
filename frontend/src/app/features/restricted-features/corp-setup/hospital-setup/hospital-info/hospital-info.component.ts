import { BehaviorSubject } from "rxjs";
import { filter, finalize, switchMap } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { CURRENCY_SYMBOL, MODAL_WIDTH, MODAL_WIDTH_SM } from "@shared/constants/utility";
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
import { HospitalPayload } from "@shared/models/payload/hospital.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";

import { HospitalInfoModalComponent } from "./hospital-info-modal/hospital-info-modal.component";
import { AutoChargeModalComponent } from "./auto-charge-modal/auto-charge-modal.component";
import { AutoChargeTypeEnum } from "@shared/enums/corp-hospital.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-hospital-info",
	templateUrl: "./hospital-info.component.html",
	styleUrls: ["./hospital-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class HospitalInfoComponent extends BaseComponent implements OnInit {
	isLoading = true;
	hospitalDetails?: HospitalViewModel;
	companyDetails?: CompanyViewModel;

	hospitalId: string | null = null;

	contactPersonEntityEnum = ContactPersonEntityEnum;
	addressEntityEnum = AddressEntityEnum;
	departmentSpecialityEntityEnum = DepartmentSpecialityEntityEnum;
	translationLanguageEnum = TranslationLanguageEnum;
	hasWriteAccess = false;
	activeLang = TranslationLanguageEnum.ENGLISH;
	buildingCount$ = new BehaviorSubject<number>(0);
	departmentCount$ = new BehaviorSubject<number>(0);

	isDeleting: boolean = false;
  statusEnum = StatusEnum;
  public currencySymbol = CURRENCY_SYMBOL;

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private hospitalWrapperService: HospitalWrapperService,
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
		this.loadHospitalDetails();
		this.handleLanguageChange();
		this.loadCountDetails();
	}

	loadCountDetails() {
		const departmentFilterConfig: ICommonFilters = {
			q: { filters: { parentMsoIdUlid: <string>this.hospitalId } }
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
			.getBuildingsCount(<string>this.hospitalId)
			.pipe(filter(count => count !== this.buildingCount$.value))
			.subscribe({
				next: count => {
					this.buildingCount$.next(count);
				}
			});
	}

	handleLanguageChange() {
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => (this.activeLang = lang as TranslationLanguageEnum)
		});
	}

	handleParams() {
		this.hospitalId = this.route.parent?.snapshot.paramMap.get("hospitalId") || null;
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_BASIC_INFO,
					refreshDataHandler: this.loadHospitalDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_CONTACT_PERSON,
					refreshDataHandler: this.loadHospitalDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_ADDRESS,
					refreshDataHandler: this.loadHospitalDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_SPECIALITY,
					refreshDataHandler: this.loadHospitalDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_SPECIALTY_STATUS,
					refreshDataHandler: this.loadHospitalDetails.bind(this)
				}
			],
			this.unsubscribe$
		);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL as string
		);
	}

	loadHospitalDetails() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(companyDetails => {
					this.companyDetails = companyDetails;
					return this.hospitalWrapperService.getHospital(this.hospitalId as string);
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
		if (this.hospitalDetails) {
			this.hospitalDetails.companyId = this.companyDetails?.idUlid as string;
      this.hospitalDetails.companyId = this.companyDetails?.idUlid as string;
      this.hospitalDetails.companyId = this.companyDetails?.idUlid as string;
		}
		const dialogRef = this.matDialog.open(HospitalInfoModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				viewData: this.hospitalDetails
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: HospitalViewModel) => {
					if (data) {
						this.dataUpdated(data);
					}
				}
			});
	}

  openAutoChargeModal() {
		const dialogRef = this.matDialog.open(AutoChargeModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				viewData: this.hospitalDetails
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: HospitalViewModel) => {
					if (data) {
						this.dataUpdated(data);
					}
				}
			});
	}

	dataUpdated(data: HospitalViewModel | ClinicViewModel | CompanyViewModel) {
		this.hospitalDetails = data as HospitalViewModel;
		this.setLatestUpdatedAtInfo();
	}

	setLatestUpdatedAtInfo() {
		let updatedInfo: ConcurrencyRequest[] = [];
		if (this.hospitalDetails) {
			updatedInfo = updatedInfo.concat(
				...this.hospitalDetails.addresses,
				...this.hospitalDetails.contactPersons,
				...this.hospitalDetails.specialities,
				this.hospitalDetails
			);
		}
		this.setUpdatedAtInfo(updatedInfo);
	}

	saveContactPersonFn = (formData: ContactPersonFormModel) => {
		const payload = HospitalPayload.mapFromViewModel(this.hospitalDetails as HospitalViewModel);
		payload.mapContactPersons([formData]);
		return this.hospitalWrapperService.addHospital(payload);
	};

	deleteContactPerson(contactPersonId: string) {
		const payload = HospitalPayload.mapFromViewModel(this.hospitalDetails as HospitalViewModel);
		payload.deleteContactPerson(contactPersonId);
		this.hospitalAddUpdateCallFun(payload);
	}

	saveAddressFn = (formData: AddressFormModel) => {
		const payload = HospitalPayload.mapFromViewModel(this.hospitalDetails as HospitalViewModel);
		payload.mapAddresses([formData]);
		return this.hospitalWrapperService.addHospital(payload);
	};

	deleteAddress(addressId: string) {
		const payload = HospitalPayload.mapFromViewModel(this.hospitalDetails as HospitalViewModel);
		payload.deleteAddress(addressId);
		this.hospitalAddUpdateCallFun(payload);
	}

	saveSpecialityFn = (formData: SpecialityFormModel) => {
		const payload = HospitalPayload.mapFromViewModel(this.hospitalDetails as HospitalViewModel);
		payload.mapSpecialities([formData]);
		return this.hospitalWrapperService.addHospital(payload);
	};

	deleteSpecialityFn(specialityId: string) {
		const payload = HospitalPayload.mapFromViewModel(this.hospitalDetails as HospitalViewModel);
		payload.deleteSpeciality(specialityId);
		this.hospitalAddUpdateCallFun(payload);
	}

  public get autoChargeType(): string {
    if (this.hospitalDetails?.autoChargeType === AutoChargeTypeEnum.FIRSTVISIT) return this.translocoService.translate('first_visit', {}, 'corpSetup')
    else if (this.hospitalDetails?.autoChargeType === AutoChargeTypeEnum.EVERYVISIT) return this.translocoService.translate('every_visit', {}, 'corpSetup')
    else return "-"
  }

	private setCompanyDetails() {
		if (this.hospitalDetails) {
			this.hospitalDetails.companyName = this.companyDetails?.title as string;
			this.hospitalDetails.companyId = this.companyDetails?.idUlid as string;
		}
	}

	private hospitalAddUpdateCallFun(payload: HospitalPayload) {
		this.isDeleting = true;
		this.hospitalWrapperService
			.addHospital(payload)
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
