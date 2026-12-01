import { EMPTY, finalize, from, map, Observable, of } from "rxjs";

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
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";

@Injectable()
export class CompletedListHelper {
	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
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
		dateTimeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		profilePicTemplate: TemplateRef<ElementRef<HTMLElement>>,
		paymentTypeTemplate: TemplateRef<ElementRef<HTMLElement>>,
		paymentPlanTemplate: TemplateRef<ElementRef<HTMLElement>>,
		noteTemplate: TemplateRef<ElementRef<HTMLElement>>,
		statusTemplate: TemplateRef<ElementRef<HTMLElement>>,
		viewActionTemplate: TemplateRef<ElementRef<HTMLElement>>,
		aptIDandNameTemplate: TemplateRef<ElementRef<HTMLElement>>,
		hospitalClinicTemplate: TemplateRef<ElementRef<HTMLElement>>,
		departmentStationTemplate: TemplateRef<ElementRef<HTMLElement>>,
    unregisteredIconTemplate: TemplateRef<ElementRef<HTMLElement>>	,
		diagnosisTemplate: TemplateRef<ElementRef<HTMLElement>>,
		investigationTemplate: TemplateRef<ElementRef<HTMLElement>>,
    patientNameTemplate: TemplateRef<ElementRef<HTMLElement>>,
	): any[] {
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
				columnLabel: this.translocoService.selectTranslate("appointment_date_time", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentDateTime"],
				fieldId: "appointmentDateTime",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: dateTimeTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("profile_pic", {}, "appointmentManagement"),
				valueFieldPath: ["profilePic"], // Required API added
				fieldId: "profilePic",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true,
				cellTemplate: profilePicTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "appointmentManagement"),
				valueFieldPath: ["patientId"],
				fieldId: "patientId",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				formatter: (rowData: AppointmentManagementViewModel) => {
					return (rowData.registrationStatusName === RegistrationStatusEnum.UNREGISTERED) ? rowData.temp_hn : rowData.patientId;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "appointmentManagement"),
				valueFieldPath: ["patientName"],
				fieldId: "patientName",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
        cellTemplate: patientNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Apt Id/Apt type ", {}, "appointmentManagement"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: aptIDandNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Hospital/Clinic ", {}, "appointmentManagement"),
				valueFieldPath: ["hospital"],
				fieldId: "hospital_name",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: hospitalClinicTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department/Station ", {}, "appointmentManagement"),
				valueFieldPath: ["department"],
				fieldId: "department_name",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: departmentStationTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("contact_number", {}, "appointmentManagement"),
				valueFieldPath: ["contactNumber"],
				fieldId: "contactNumber",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room", {}, "appointmentManagement"),
				valueFieldPath: ["room_details", "title"],
				fieldId: "room",
				visible: false,
				disabled: false,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("employee_id_(MEA)", {}, "appointmentManagement"),
				valueFieldPath: ["employeeId"], // Required API added
				fieldId: "employeeId",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("visit_date_time", {}, "appointmentManagement"),
				valueFieldPath: ["visitDateTime"], // Required API added
				fieldId: "visitDateTime",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "appointmentManagement"),
				valueFieldPath: ["vnAn"],
				fieldId: "vnAn",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("visit_type", {}, "appointmentManagement"),
				valueFieldPath: ["visitType"], // Required API added
				fieldId: "visitType",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("citizen_id/Passport", {}, "appointmentManagement"),
				valueFieldPath: ["citizenIdAndPassport"], // Required API added
				fieldId: "citizenIdAndPassport", // Required API added
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("non_thai_id_card", {}, "appointmentManagement"),
				valueFieldPath: ["nonThaiIdCard"], // Required API added
				fieldId: "nonThaiIdCard",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("age", {}, "appointmentManagement"),
				valueFieldPath: ["age"], // Required API added
				fieldId: "age",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("date_of_birth", {}, "appointmentManagement"),
				valueFieldPath: ["dateOfBirth"], // Required API added
				fieldId: "dateOfBirth",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pre_order", {}, "appointmentManagement"),
				valueFieldPath: ["preOrder"],
				fieldId: "preOrder",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("scheduled_by", {}, "appointmentManagement"),
				valueFieldPath: ["scheduledBy"],
				fieldId: "scheduledByName",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "appointmentManagement"),
				valueFieldPath: ["doctorName"],
				fieldId: "doctorName",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("investigation_preorder", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "investigation",
				minWidth: "200px",
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: investigationTemplate
			},
      {
				columnLabel: this.translocoService.selectTranslate("diagnosis", {}, "appointmentManagement"),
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
				columnLabel: this.translocoService.selectTranslate("payor_type", {}, "appointmentManagement"),
				valueFieldPath: ["payorType"], // Required API added
				fieldId: "payorType",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true,
				cellTemplate: paymentTypeTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("payor_plan", {}, "appointmentManagement"),
				valueFieldPath: ["payorPlan"], // Required API added
				fieldId: "payorPlan",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true,
				cellTemplate: paymentPlanTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("outstanding_payment", {}, "appointmentManagement"),
				valueFieldPath: ["outstandingPayment"], // Required API added
				fieldId: "outstandingPayment",
				width: "15%",
				sortable: true,
				visible: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("appointment_note", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentNote"],
				fieldId: "appointmentNote",
				width: "15%",
				sortable: true,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: noteTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "appointmentManagement"),
				valueFieldPath: ["status"],
				fieldId: "status",
				sortable: false,
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				class: "align-middle",
				pinned: "right",
				visible: true,
				disabled: true,
				show: true,
				cellTemplate: viewActionTemplate
			}
		];
	}

	getComboFilter(isDoctorOrNurse: boolean = false): Observable<IFiltersComboConfig[]> {

		return this.hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(this.pageConfig).pipe(
      map((resHospitalOptions) => {
        const filterConfig = [
          {
            filterName$: this.translocoService.selectTranslate("appointment_type", {}, "appointmentManagement"),
            showTabs: false,
            tabList: [
              {
                tabName$: of(""),
                headerText$: this.translocoService.selectTranslate("appointment_type", {}, "appointmentManagement"),
                showHeaderText: false,
                showSelectionCount: false,
                tabFiltersConfig: [
                  {
                    filterType: FiltersComboEnum.GROUP_CHECKBOX,
                    filterConfig: {
                      labelName$: this.translocoService.selectTranslate("appointment_type", {}, "appointmentManagement"),
                      isPaginatedData: true,
                      id: "appointmentType",
                      isAsyncData: true,
                      showSelectionCount: true,
                      multiple: true,
                      selectedColor: "accent",
                      dataObs$: () => {
                        return this.sharedWrapperService.getEnumTypeComboFilter({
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
            filterName$: this.translocoService.selectTranslate("schedule_status", {}, "appointmentManagement"),
            showTabs: false,
            tabList: [
              {
                tabName$: of(""),
                headerText$: this.translocoService.selectTranslate("schedule_status", {}, "appointmentManagement"),
                showHeaderText: false,
                showSelectionCount: false,
                tabFiltersConfig: [
                  {
                    filterType: FiltersComboEnum.GROUP_CHECKBOX,
                    filterConfig: {
                      labelName$: this.translocoService.selectTranslate("schedule_status", {}, "appointmentManagement"),
                      isPaginatedData: true,
                      id: "scheduleStatus",
                      isAsyncData: true,
                      showSelectionCount: true,
                      multiple: true,
                      dataObs$: () => {
                        return this.sharedWrapperService
                          .getEnumTypeComboFilter({
                            enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
                          })
                          .pipe(
                            map(element =>
                              element.filter(data =>
                                [
                                  AppointmentStatusV2Enum.MISSED,
                                  AppointmentStatusV2Enum.CANCELLED,
                                  AppointmentStatusV2Enum.VISITED,
                                  AppointmentStatusV2Enum.REVOKED,
                                  AppointmentStatusV2Enum.REJECTED,
                                ].includes(data.label)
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
            filterName$: this.translocoService.selectTranslate("registration_status", {}, "appointmentManagement"),
            showTabs: false,
            tabList: [
              {
                tabName$: of(""),
                headerText$: this.translocoService.selectTranslate("registration_status", {}, "appointmentManagement"),
                showHeaderText: false,
                showSelectionCount: false,
                tabFiltersConfig: [
                  {
                    filterType: FiltersComboEnum.GROUP_CHECKBOX,
                    filterConfig: {
                      labelName$: this.translocoService.selectTranslate("registration_status", {}, "appointmentManagement"),
                      isPaginatedData: true,
                      id: "registrationStatus",
                      isAsyncData: true,
                      showSelectionCount: true,
                      multiple: true,
                      dataObs$: () => {
                        return this.sharedWrapperService.getEnumTypeComboFilter({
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
            filterName$: this.translocoService.selectTranslate("confirmation_status", {}, "appointmentManagement"),
            showTabs: false,
            tabList: [
              {
                tabName$: of(""),
                headerText$: this.translocoService.selectTranslate("confirmation_status", {}, "appointmentManagement"),
                showHeaderText: false,
                showSelectionCount: false,
                tabFiltersConfig: [
                  {
                    filterType: FiltersComboEnum.GROUP_CHECKBOX,
                    filterConfig: {
                      labelName$: this.translocoService.selectTranslate("confirmation_status", {}, "appointmentManagement"),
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
            filterName$: this.translocoService.selectTranslate(
              "diagnosis",
              {},
              "appointmentManagement"
            ),
            showTabs: false,
            tabList: [
              {
                tabName$: of(""),
                headerText$: this.translocoService.selectTranslate("diagnosis", {}, "appointmentManagement"),
                showHeaderText: false,
                showSelectionCount: false,
                tabFiltersConfig: [
                  {
                    filterType: FiltersComboEnum.AUTOCOMPLETE,
                    filterConfig: {
                      id: "medical_code_parent_id",
                      labelName$: this.translocoService.selectTranslate("parent_diagnosis", {}, "appointmentManagement"),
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
                        return this.sharedWrapperService.getAuoCompleteMedicalCodeParentName(pageConfig).pipe(finalize(() => this._cdr.detectChanges()));
                      }
                    } as any as IFiltersComboAutoComplete<MedicalCodeParentViewModel>
                  },
                  {
                    filterType: FiltersComboEnum.AUTOCOMPLETE,
                    filterConfig: {
                      id: "medical_code_id",
                      labelName$: this.translocoService.selectTranslate("diagnosis_code", {}, "appointmentManagement"),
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

                        return this.sharedWrapperService.getAuoCompleteMedicalCodeChildListName(pageConfig).pipe(finalize(() => this._cdr.detectChanges()));
                      }
                    } as any as IFiltersComboAutoComplete<MedicalCodeChildViewModal>
                  }
                ] as Array<IFiltersComboTabFiltersConfig>
              }
            ] as Array<IFiltersComboTabListConfig>
          }
        ];

				const hospitalConfig = {
					filterName$: this.translocoService.selectTranslate("hospital_clinic_department", {}, "appointmentManagement"),
					showTabs: false,
					tabList: [
						{
							tabName$: of(""),
							headerText$: this.translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
							showHeaderText: false,
							showSelectionCount: false,
							tabFiltersConfig: [
								{
									filterType: FiltersComboEnum.AUTOCOMPLETE,
									filterConfig: {
										id: "hospital",
										labelName$: this.translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
										isPaginatedData: false,
										isAsyncData: false,
										multiple: false,
										isSeacrchAble: true,
										options: resHospitalOptions,

									} as any as IFiltersComboAutoComplete<IHospital>
								},
								{
									filterType: FiltersComboEnum.AUTOCOMPLETE,
									filterConfig: {
										id: "department",
										labelName$: this.translocoService.selectTranslate("department", {}, "appointmentManagement"),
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
											pageConfig.parentMsoIdUlid = pageConfig.hospital;
											delete pageConfig.hospital;
											return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
										}
									} as any as IFiltersComboAutoComplete<any>
								}
							] as Array<IFiltersComboTabFiltersConfig>
						}
					] as Array<IFiltersComboTabListConfig>
				};

				if(!isDoctorOrNurse) {
					filterConfig.splice(1, 0, hospitalConfig);
				}

				return filterConfig;
      })
    )
	}
}
