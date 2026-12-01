import { BehaviorSubject, EMPTY, Observable, forkJoin, map, of } from "rxjs";

import { Injectable } from "@angular/core";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";
import { AppointmentStatusV2Enum } from "@shared/enums/appointment-status-v2.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboConfig,
	IFiltersComboCheckbox,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig,
	IFiltersComboAutoComplete
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TranslocoService } from "@jsverse/transloco";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";

@Injectable()
export class PatientAppointmentMainHelper {
	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _hospitalWrapperService: HospitalWrapperService,
		private _opdWrapperService: OpdWrapperService,
		private _masterDataService: MasterDataService,
		private _companyWrapperService: CompanyWrapperService
	) {}

  public pageConfig : ICommonFilters = {
    q: {
      filters: {
        status: true
      }
    }
  }

	private _existingAppointmentPatientForm$: BehaviorSubject<PatientAppointmentViewModel | undefined | any> =
		new BehaviorSubject<PatientAppointmentViewModel | undefined>(undefined);

	existingAppointmentPatientForm$: Observable<PatientAppointmentViewModel | undefined> =
		this._existingAppointmentPatientForm$.asObservable();

	reset(): void {
		this._existingAppointmentPatientForm$.next(undefined);
	}

	setValue(patientData: PatientAppointmentViewModel): void {
		this._existingAppointmentPatientForm$.next(patientData);
	}

	currentValue(): PatientAppointmentViewModel | undefined {
		return this._existingAppointmentPatientForm$.value;
	}

	getComboFilter(): Observable<IFiltersComboConfig[]> {
		return forkJoin([
			this._hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(this.pageConfig),
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES),
			this._companyWrapperService.getFirstCompanyDetails()
		]).pipe(
			map(([resHospitalOptions, resFacilityResourceType, resStationType, resOrganization]) => {
				const facilityResourceType = resFacilityResourceType.items.find(
					value => value.label === FacilityResourceTypesEnum.NURSE_STATION
				)?.idInt;
				const stationType = resStationType.items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt;
				const organizationUlid = resOrganization.idUlid;

				return [
					{
						filterName$: this._translocoService.selectTranslate("appointment_type", {}, "appointmentManagement"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this._translocoService.selectTranslate("appointment_type", {}, "appointmentManagement"),
								showHeaderText: false,
				        showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.GROUP_CHECKBOX,
										filterConfig: {
											labelName$: this._translocoService.selectTranslate(
												"appointment_type",
												{},
												"appointmentManagement"
											),
											isPaginatedData: true,
											id: "appointmentType",
											isAsyncData: true,
											showSelectionCount: true,
											multiple: true,
											selectedColor: "accent",
											dataObs$: () => {
												return this._sharedWrapperService.getEnumTypeComboFilter({
													enum_type: EnumTypesApiEnum.APPOINTMENT_TYPE
												});
											}
										} as IFiltersComboCheckbox<any>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					},
					{
						filterName$: this._translocoService.selectTranslate(
							"hospital_clinic_department_station_doctor",
							{},
							"appointmentManagement"
						),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this._translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "hospital",
											labelName$: this._translocoService.selectTranslate(
												"hospital_clinic",
												{},
												"appointmentManagement"
											),
											isPaginatedData: false,
											isAsyncData: false,
											multiple: false,
											isSeacrchAble: true,
											options: resHospitalOptions
										} as any as IFiltersComboAutoComplete<IHospital>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "department",
											labelName$: this._translocoService.selectTranslate("department", {}, "appointmentManagement"),
											isPaginatedData: false,
											isAsyncData: true,
											multiple: false,
											isDependent: true,
											dependentId: "hospital",
											isSeacrchAble: false,
											showSelectionCount: true,
											dataObs$: (pageConfig: any, search: string) => {
												if (!pageConfig.hospital) {
													return EMPTY;
												}
                        if (!pageConfig.q) {
                          pageConfig.q = {};
                        }
                        pageConfig.q.filters = {
                            parentMsoIdUlid: pageConfig.hospital,
                            status: true
                        };
												return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig);
											}
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "station",
											labelName$: this._translocoService.selectTranslate("station", {}, "appointmentManagement"),
											isPaginatedData: false,
											isAsyncData: true,
											multiple: false,
											isDependent: true,
											dependentId: "department",
											isSeacrchAble: false,
											showSelectionCount: true,
											dataObs$: (pageConfig: any, search: string) => {
												if (!pageConfig.department) {
													return EMPTY;
												}

												const filters: ICommonFilters = {
													q: {
														filters: {
															departmentIdUlids: [pageConfig.department ?? ""],
															facilityResourceType: facilityResourceType,
															stationType: stationType,
															status: true
														}
													}
												};
												return this._opdWrapperService.getAllNurseStationsForAutoComplete(filters);
											}
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "doctor",
											labelName$: this._translocoService.selectTranslate("doctor", {}, "appointmentManagement"),
											isPaginatedData: false,
											isAsyncData: true,
											multiple: false,
											isDependent: true,
											dependentId: "department",
											isSeacrchAble: true,
											showSelectionCount: true,
											dataObs$: (pageConfig: any, search: string) => {
												if (!pageConfig.department) {
													return EMPTY;
												}

												const filters: ICommonFilters = {
													q: {
                            pageSize: 500,
														filters: {
															staffFullName: undefined,
                              department: pageConfig.department
														}
													},
                          page: 1,

												};
												return this._opdWrapperService.getAllDoctorListForAutocomplete(organizationUlid, filters);
											}
										} as any as IFiltersComboAutoComplete<any>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					},
					{
						filterName$: this._translocoService.selectTranslate("schedule_status", {}, "appointmentManagement"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this._translocoService.selectTranslate("schedule_status", {}, "appointmentManagement"),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.GROUP_CHECKBOX,
										filterConfig: {
											labelName$: this._translocoService.selectTranslate(
												"schedule_status",
												{},
												"appointmentManagement"
											),
											isPaginatedData: true,
											id: "scheduleStatus",
											isAsyncData: true,
											showSelectionCount: true,
											multiple: true,
											dataObs$: () => {
												return this._sharedWrapperService
													.getEnumTypeComboFilter({
														enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
													})
													.pipe(
														map(element =>
															element.filter(
																data =>
																	data.label === AppointmentStatusV2Enum.SCHEDULED ||
																	data.label === AppointmentStatusV2Enum.RESCHEDULED
															)
														)
													);
											}
										} as IFiltersComboCheckbox<any>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					},
					{
						filterName$: this._translocoService.selectTranslate("confirmation_status", {}, "appointmentManagement"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this._translocoService.selectTranslate("confirmation_status", {}, "appointmentManagement"),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.GROUP_CHECKBOX,
										filterConfig: {
											labelName$: this._translocoService.selectTranslate(
												"confirmation_status",
												{},
												"appointmentManagement"
											),
											isPaginatedData: true,
											id: "confirmationStatus",
											isAsyncData: true,
											showSelectionCount: true,
											multiple: true,
											dataObs$: () => {
												return of([
													{
														label: "Unconfirmed",
														id: 0,
														value: 0
													} as AutoCompleteOption<any>,
													{
														label: "Confirmed",
														id: 1,
														value: 1
													} as AutoCompleteOption<any>
												]);
											}
										} as IFiltersComboCheckbox<any>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					}
				];
			})
		);
	}
}
