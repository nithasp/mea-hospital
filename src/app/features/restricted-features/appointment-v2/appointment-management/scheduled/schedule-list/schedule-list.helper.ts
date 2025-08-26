import { EMPTY, finalize, forkJoin, from, map, Observable, of } from "rxjs";

import { ChangeDetectorRef, ElementRef, Injectable, TemplateRef } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { AppointmentStatusV2Enum } from "@shared/enums/appointment-status-v2.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { FilterEnum } from "@shared/enums/filter.enum";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";

@Injectable()
export class ScheduleListHelper {
	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _hospitalWrapperService: HospitalWrapperService,
		private _opdWrapperService: OpdWrapperService,
    private _cdr: ChangeDetectorRef
	) {}

  public pageConfig : ICommonFilters = {
    q: {
      filters: {
        status: true
      }
    }
  }

	getTableColumnHeaders(
		appointmentDateTimeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		createDateTimeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		profilePicTemplate: TemplateRef<ElementRef<HTMLElement>>,
		paymentTypeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		paymentPlanTemplate: TemplateRef<ElementRef<HTMLElement>>,
		noteTemplate: TemplateRef<ElementRef<HTMLElement>>,
		statusTemplate: TemplateRef<ElementRef<HTMLElement>>,
		viewActionTemplate: TemplateRef<ElementRef<HTMLElement>>,
		aptIdAptTypeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		hospitalClinicTemplate: TemplateRef<ElementRef<HTMLElement>>,
		departmentStationTemplate: TemplateRef<ElementRef<HTMLElement>>,
		unregisteredIconTemplate: TemplateRef<ElementRef<HTMLElement>>,
		doctorTemplate: TemplateRef<ElementRef<HTMLElement>>,
		diagnosisTemplate: TemplateRef<ElementRef<HTMLElement>>,
		investigationTemplate: TemplateRef<ElementRef<HTMLElement>>,
    patientNameTemplate: TemplateRef<ElementRef<HTMLElement>>,
	): Array<any> {
		return [
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "unregisteredIcon",
				width: "20px",
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: unregisteredIconTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("create_date", {}, "appointmentManagement"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "180px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: createDateTimeTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("apt_date", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentDateTime"],
				fieldId: "appointmentDateTime",
				width: "180px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: appointmentDateTimeTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("profile_pic", {}, "appointmentManagement"),
				valueFieldPath: ["profilePic"],
				fieldId: "profilePic",
				width: "150px",
				visible: true,
				show: false,
				hide: true,
				cellTemplate: profilePicTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "appointmentManagement"),
				valueFieldPath: ["patientName"],
				fieldId: "patientName",
				width: "150px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
        cellTemplate: patientNameTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "appointmentManagement"),
				valueFieldPath: ["patientId"],
				fieldId: "patientId",
				width: "150px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				formatter: (rowData: AppointmentManagementViewModel) => {
					return (rowData.registrationStatusName === RegistrationStatusEnum.UNREGISTERED) ? rowData.temp_hn : rowData.patientId;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("apt_id_apt_type", {}, "appointmentManagement"),
				valueFieldPath: ["id", "appointmentType"],
				fieldId: "appointmentIdAppointmentType",
				width: "200px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: aptIdAptTypeTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
				valueFieldPath: ["hospitalName"],
				fieldId: "hospitalName",
				width: "150px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: hospitalClinicTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("department_station", {}, "appointmentManagement"),
				valueFieldPath: ["departmentName", "stationName"],
				fieldId: "departmentStation",
				width: "200px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: departmentStationTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("contact_number", {}, "appointmentManagement"),
				valueFieldPath: ["contactNumber"],
				fieldId: "contactNumber",
				width: "150px",
				visible: true,
				disabled: true,
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("room", {}, "appointmentManagement"),
				valueFieldPath: ["room_details", "title"],
				fieldId: "room",
				visible: false,
				disabled: false,
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("doctor", {}, "appointmentManagement"),
				valueFieldPath: ["doctorName"],
				fieldId: "doctorName",
				width: "150px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: doctorTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("investigation_preorder", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "investigation",
				minWidth: "200px",
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: investigationTemplate
			},
      {
				columnLabel: this._translocoService.selectTranslate("diagnosis", {}, "appointmentManagement"),
				valueFieldPath: ["diagnosis_list"],
				fieldId: "diagnosis",
				width: "15%",
				sortable: false,
				visible: true,
				disabled: true,
				show: true,
        cellTemplate: diagnosisTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("scheduled_by", {}, "appointmentManagement"),
				valueFieldPath: ["updated_by_name"],
				fieldId: "scheduledByName",
				width: "180px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("appointment_note", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentNote"],
				fieldId: "appointmentNote",
				width: "150px",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: noteTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("status", {}, "appointmentManagement"),
				valueFieldPath: ["status"],
				fieldId: "status",
				sortable: false,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: statusTemplate
			},
			{
				columnLabel: this._translocoService.selectTranslate("employee_id_(MEA)", {}, "appointmentManagement"),
				valueFieldPath: ["employeeId"],
				fieldId: "employeeId",
				width: "150px",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("visit_date_time", {}, "appointmentManagement"),
				valueFieldPath: ["visitDateTime"],
				fieldId: "visitDateTime",
				width: "180px",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("VN/AN", {}, "appointmentManagement"),
				valueFieldPath: ["vnAn"],
				fieldId: "visitNumberAdmissionNumber",
				width: "100px",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("visit_type", {}, "appointmentManagement"),
				valueFieldPath: ["visitType"],
				fieldId: "visitType",
				width: "150px",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("citizen_id/Passport", {}, "appointmentManagement"),
				valueFieldPath: ["citizenIdAndPassport"],
				fieldId: "citizenIdAndPassport",
				width: "210px",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("non_thai_id_card", {}, "appointmentManagement"),
				valueFieldPath: ["nonThaiIdCard"],
				fieldId: "nonThaiIdCard",
				width: "200px",
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("age", {}, "appointmentManagement"),
				valueFieldPath: ["age"],
				fieldId: "age",
				width: "100px",
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("date_of_birth", {}, "appointmentManagement"),
				valueFieldPath: ["dateOfBirth"],
				fieldId: "dateOfBirth",
				width: "180px",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			// {
			// 	columnLabel: this._translocoService.selectTranslate("pre_order", {}, "appointmentManagement"),
			// 	valueFieldPath: ["preOrder"],
			// 	fieldId: "preOrder",
			// 	width: "150px",
			// 	sortable: true,
			// 	visible: true,
			// 	show: false,
			//  hide: true
			// },
			{
				columnLabel: this._translocoService.selectTranslate("payor_type", {}, "appointmentManagement"),
				valueFieldPath: ["payorType"],
				fieldId: "payorType",
				width: "150px",
				visible: true,
				show: false,
				cellTemplate: paymentTypeTemplate,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("payor_plan", {}, "appointmentManagement"),
				valueFieldPath: ["payorPlan"],
				fieldId: "payorPlan",
				width: "150px",
				visible: true,
				show: false,
				cellTemplate: paymentPlanTemplate,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("outstanding_payment", {}, "appointmentManagement"),
				valueFieldPath: ["outstandingPayment"],
				fieldId: "outstandingPayment",
				width: "180px",
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				class: "align-middle",
				pinned: "right",
				cellTemplate: viewActionTemplate,
				visible: true,
				disabled: true,
				show: true
			}
		];
	}

	getComboFilter(isDoctorOrNurse: boolean = false): Observable<IFiltersComboConfig[]> {
		return this._hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(this.pageConfig).pipe(
			map(resHospitalOptions => {
				const filterConfig = [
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
						filterName$: this._translocoService.selectTranslate("registration_status", {}, "appointmentManagement"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this._translocoService.selectTranslate("registration_status", {}, "appointmentManagement"),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.GROUP_CHECKBOX,
										filterConfig: {
											labelName$: this._translocoService.selectTranslate(
												"registration_status",
												{},
												"appointmentManagement"
											),
											isPaginatedData: true,
											id: "registrationStatus",
											isAsyncData: true,
											showSelectionCount: true,
											multiple: true,
											dataObs$: () => {
												return this._sharedWrapperService.getEnumTypeComboFilter({
													enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_STATUS
												});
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
					},
          {
            filterName$: this._translocoService.selectTranslate(
              "diagnosis",
              {},
              "appointmentManagement"
            ),
            showTabs: false,
            tabList: [
              {
                tabName$: of(""),
                headerText$: this._translocoService.selectTranslate("diagnosis", {}, "appointmentManagement"),
                showHeaderText: false,
                showSelectionCount: false,
                tabFiltersConfig: [
                  {
                    filterType: FiltersComboEnum.AUTOCOMPLETE,
                    filterConfig: {
                      id: "medical_code_parent_id",
                      labelName$: this._translocoService.selectTranslate("parent_diagnosis", {}, "appointmentManagement"),
                      multiple: false,
                      isSeacrchAble: true,
                      isApiBased: true,
                      isV2Apis: true,
                      pageConfigV2: {
                        page_no: 1,
                        page_size: DEFAULT_PAGE_SIZE,
                        search_in: "code_name,sequence,code_id",
                        is_active: 1
                      },
                      apiCallV2$: (pageConfig: any) => {
                        pageConfig.search_in = "code_name,sequence,code_id";
                        return this._sharedWrapperService.getAuoCompleteMedicalCodeParentName(pageConfig).pipe(finalize(() => this._cdr.detectChanges()));
                      }
                    } as any as IFiltersComboAutoComplete<MedicalCodeParentViewModel>
                  },
                  {
                    filterType: FiltersComboEnum.AUTOCOMPLETE,
                    filterConfig: {
                      id: "medical_code_id",
                      labelName$: this._translocoService.selectTranslate("diagnosis_code", {}, "appointmentManagement"),
                      multiple: false,
                      isDependent: true,
                      dependentId: "medical_code_parent_id",
                      isSearchable: true,
                      isApiBased: true,
                      isV2Apis: true,
                      pageConfigV2: {
                        page_no: 1,
                        page_size: DEFAULT_PAGE_SIZE,
                        search_in: "code_id,english_name,regional_name",
                        is_active: 1
                      },
                      apiCallV2$: (pageConfig: any) => {
                        if (!pageConfig.medical_code_parent_id) {
                          return EMPTY;
                        }
                        pageConfig.parent_id = pageConfig.medical_code_parent_id;

                        return this._sharedWrapperService.getAuoCompleteMedicalCodeChildListName(pageConfig).pipe(finalize(() => this._cdr.detectChanges()));
                      }
                    } as any as IFiltersComboAutoComplete<MedicalCodeChildViewModal>
                  }
                ] as Array<IFiltersComboTabFiltersConfig>
              }
            ] as Array<IFiltersComboTabListConfig>
          }
				];

				const hospitalConfig = {
					filterName$: this._translocoService.selectTranslate(
						"hospital_clinic_department",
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
										labelName$: this._translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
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
										isSearchable: false,
										showSelectionCount: true,
                    dataObs$: (pageConfig: any, search: string) => {
                      if (!pageConfig.hospital) {
                          return EMPTY;
                      }
                      if (!pageConfig.q) {
                          pageConfig.q = {};
                      }
                      pageConfig.q.selectedIdOnTop = [pageConfig.hospital];
                      pageConfig.q.filters = {
                          parentMsoIdUlid: pageConfig.hospital,
                          status: true
                      };
                      return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig);
                  }
									} as any as IFiltersComboAutoComplete<any>
								}
							] as Array<IFiltersComboTabFiltersConfig>
						}
					] as Array<IFiltersComboTabListConfig>
				};

				if (!isDoctorOrNurse) {
					filterConfig.splice(1, 0, hospitalConfig);
				}

				return filterConfig;
			})
		);
	}

	getFilterConfigSearch(): IFilterConfig[] {
		const filters: Array<IFilterConfig> = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "id",
							displayValue$: this._translocoService.selectTranslate("appointment_id", {}, "appointmentManagement"),
							value: "appointmentId"
						},
						{
							id: "patient_id",
							displayValue$: this._translocoService.selectTranslate("patient_id", {}, "appointmentManagement"),
							value: "patientId"
						},
						{
							id: "patient_name",
							displayValue$: this._translocoService.selectTranslate("patient_name", {}, "appointmentManagement"),
							value: "patientName"
						},
						{
							id: "doctor_name",
							displayValue$: this._translocoService.selectTranslate("doctor", {}, "appointmentManagement"),
							value: "doctor"
						},
						{
							id: "scheduled_by",
							displayValue$: this._translocoService.selectTranslate("schedule_by", {}, "appointmentManagement"),
							value: "scheduleBy"
						},
						{
							id: "citizen_id",
							displayValue$: this._translocoService.selectTranslate("citizen_id", {}, "appointmentManagement"),
							value: "citizenId"
						},
						{
							id: "patient_contact_number",
							displayValue$: this._translocoService.selectTranslate("contact_number", {}, "appointmentManagement"),
							value: "contactNumber"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return filters;
	}

  getBulkUploadTableColumnHeaders(): Array<any> {
    return  [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "rowIndex",
				width: "2%",
				class: "align-middle !text-center"
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "appointmentManagement"),
				valueFieldPath: ["patientId"],
				fieldId: "patientId",
				width: "5%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "appointmentManagement"),
				valueFieldPath: ["patientName"],
				fieldId: "patientName",
				width: "8%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("appointment_date", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentDate"],
				fieldId: "appointmentDate",
				width: "12%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
				valueFieldPath: ["hospitalName"],
				fieldId: "hospitalName",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("department", {}, "appointmentManagement"),
				valueFieldPath: ["departmentName"],
				fieldId: "departmentName",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("station", {}, "appointmentManagement"),
				valueFieldPath: ["stationName"],
				fieldId: "stationName",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("doctor_other_med_staff", {}, "appointmentManagement"),
				valueFieldPath: ["staffName"],
				fieldId: "doctorName",
				width: "12%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("appointment_note", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentNote"],
				fieldId: "appointmentNote",
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("remark", {}, "appointmentManagement"),
				valueFieldPath: [],
				fieldId: "remark",
				width: "13%",
				cellTemplate: null
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "remove",
				width: "4%",
				static: true,
				class: "align-middle !text-center"
			}
		];
  }
}
