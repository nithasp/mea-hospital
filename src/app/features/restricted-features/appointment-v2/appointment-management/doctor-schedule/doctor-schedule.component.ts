import { AfterViewInit, Component, ComponentRef, OnInit, ViewChild, ViewContainerRef } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { PageEvent } from "@angular/material/paginator";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AptCalendarLegendsComponent } from "@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { HolidayStatusEnum } from "@shared/enums/holidayStatus.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import {
	addDuration,
	formatLocalDate,
	getCurrentDateTime,
	getCurrentDepartment,
	getCurrentInstitution,
	getCurrentLocalDateTime,
	getCurrentNursingStation,
	getLocalEndOfMonthByFormat,
	getStartOfMonth,
	getUTCDate,
	holidayDateClassFormatter,
	parseDate
} from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IDoctorScheduleFilter } from "@shared/models/interfaces/filters/IDoctorScheduleFilter";
import { DoctorScheduleViewModel } from "@shared/models/view/doctor-schedule.view";
import { HolidayViewModel } from "@shared/models/view/holiday.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { catchError, debounceTime, EMPTY, finalize, of, Subject, switchMap, takeUntil, tap } from "rxjs";

@Component({
	selector: "app-doctor-schedule",
	templateUrl: "./doctor-schedule.component.html",
	styleUrl: "./doctor-schedule.component.scss"
})
export class DoctorScheduleComponent extends BaseComponent implements AfterViewInit, OnInit {
	public columns: ITableColumn<DoctorScheduleViewModel>[];
	public data: DoctorScheduleViewModel[];
	public totalItems: number = 0;
	public isLoading: boolean;
	public todayDate = getCurrentDateTime("YYYY-MM-DD");
	public maxDate = addDuration(getCurrentDateTime(), 1, "year").format("YYYY-MM-DD");
	public isHospitalReset: boolean = false;
	public isDeptReset: boolean = false;
	public isDoctorReset: boolean = false;
	public isStationReset: boolean = false;
	public facilityResourceType: number;
	public organizationId: string;
	public msoTypes: string[] = [];
	public holidayStatus: number[] = [];
	public reloadDepart: boolean = false;
	public reloadStation: boolean = false;

	protected dateClass: (date: Date) => MatCalendarCellCssClasses;
	public datePickerFooter: ComponentRef<AptCalendarLegendsComponent>;

	public pageConfig: IDoctorScheduleFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public doctorDutyPageConfig: IDoctorScheduleFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public hospitalFormControl = new FormControl<string[] | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	public departmentFormControl = new FormControl<string[] | null>(null);
	public stationFormControl = new FormControl<string[] | null>(null);
	public doctorFormControl = new FormControl<string[] | null>(null);
	public serviceDateControl = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});

	private _triggerApply$: Subject<void> = new Subject();

	@ViewChild("doctorSelectComponent") doctorSelectComponent: SelectComponent;
	constructor(
		private router: Router,
		private translocoService: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private generalAdminWrapperService: GeneralAdminWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private viewContainerRef: ViewContainerRef
	) {
		super();
	}

	ngOnInit(): void {
		// this.serviceDateControl.setValue(this.todayDate);
		this.getFacilityResourceTypeEnum();
		this.getMsoTypes();
		this.getHolidayStatus();
		this.getCompanyDetails();
		this.datePickerFooter = this.viewContainerRef.createComponent(AptCalendarLegendsComponent);
		this.datePickerFooter.instance.isHolidayView = true;
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setDefaultValue();
			this.setTableConfig();
			this.doctorScheduleList();
			this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
			this.controlListener();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get isFilterApplied(): boolean {
		return !!this.hospitalFormControl.value?.length && !!this.serviceDateControl.value;
	}

	private controlListener() {
		this.hospitalFormControl.valueChanges
			.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$))
			.subscribe(res => {
				this.isDoctorReset = !this.isDoctorReset;
			});

		this.departmentFormControl.valueChanges
			.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$))
			.subscribe(res => {
				this.isDoctorReset = !this.isDoctorReset;
			});

		this.stationFormControl.valueChanges
			.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$))
			.subscribe(res => {
				this.isDoctorReset = !this.isDoctorReset;
			});

		this.serviceDateControl.valueChanges
			.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$))
			.subscribe(res => {
				this.isDoctorReset = !this.isDoctorReset;
			});
	}

	private setDefaultValue() {
		this.hospitalFormControl.setValue([getCurrentInstitution()]);
		this.departmentFormControl.setValue([getCurrentDepartment()]);
		this.stationFormControl.setValue([getCurrentNursingStation()]);
    this.serviceDateControl.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
	}

	public handleHospitalInitialValueSet(data: any) {
		this.reloadDepart = !this.reloadDepart;
		this.departmentFormControl.setValue([getCurrentDepartment()]);
	}

	public handleDeptInitialValueSet(data: any) {
		this.reloadStation = !this.reloadStation;
		this.stationFormControl.setValue([getCurrentNursingStation()]);
	}

	public handleApply() {
		if (!this.isFilterApplied) return;

		if (this.hospitalFormControl.value?.length) {
			this.pageConfig.hospital_uuid = this.hospitalFormControl.value;
		} else {
			delete this.pageConfig.hospital_uuid;
		}

		if (this.departmentFormControl.value?.length) {
			this.pageConfig.department_uuid = this.departmentFormControl.value;
		} else {
			delete this.pageConfig.department_uuid;
		}

		if (this.stationFormControl.value?.length) {
			this.pageConfig.station_uuid = this.stationFormControl.value;
		} else {
			delete this.pageConfig.station_uuid;
		}

		if (this.doctorFormControl.value?.length) {
			this.pageConfig.doctor_uuid = this.doctorFormControl.value;
		} else {
			delete this.pageConfig.doctor_uuid;
		}

		if (this.serviceDateControl.value) {
			this.pageConfig.service_date = formatLocalDate(this.serviceDateControl.value, DAYJS_DATE_FORMAT);
		} else {
			delete this.pageConfig.service_date;
		}

		this._triggerApply$.next();
	}

	public handleDateChange(event: any) {
		if (typeof event?.date !== "string") return;

		delete this.pageConfig.doctor_uuid;

		this.serviceDateControl.setValue(event?.date);
		this.pageConfig.service_date = formatLocalDate(this.serviceDateControl.value ?? "", DAYJS_DATE_FORMAT);

		this._triggerApply$.next();
	}

	private doctorScheduleList() {
		this._triggerApply$
			.pipe(
				debounceTime(DEBOUNCE_TIME),
				this.pickUntil(),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this.appointmentManagementWrapperService.getDoctorScheduleList(this.pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.data = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	protected monthChanged(event: string | null) {
		if (!event) return;

		const formattedStartDate = parseDate(event, "DD-MM-YYYY", "YYYY-MM-DD");

		const holidayPageConfig: ICommonFilters = {
			q: {
				filters: {
					startDate: getUTCDate(this.todayDate),
					// endDate: getUTCDate(this.maxDate),
					organizationIdUlid: this.organizationId,
					holidayStatuses: this.holidayStatus
				},
				searches: {},
				pageSize: 150
			},
			page: 1
		};

		this.generalAdminWrapperService
			.getHolidayList(holidayPageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: holidays => {
					if (holidays) this.dateClass = this.createDateClassFunction(holidays.items);
				},
				error: err => {
					console.error("Error:", err);
				}
			});
	}

	private createDateClassFunction(holidayResponse: HolidayViewModel[]) {
		return holidayDateClassFormatter(holidayResponse);
	}

	protected hospitalListApi = (filter: ICommonFilters, search: string) => {
		if (!this.msoTypes.length) return EMPTY;

		filter.q = filter.q || {};
		filter.q.searches = { ...filter.q.searches, title: search };
		filter.q.filters = filter.q.filters || {};
		filter.q.filters.msoTypes = this.msoTypes;

		return this.hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(filter);
	};

	public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = { parentMsoIdUlids: this.hospitalFormControl.value, department: search };
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search };

		pageConfig.q.searches = {
			title: search
		};

		if (!this.hospitalFormControl.value?.length) return of([]);
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		if (pageConfig.q.selectedIdOnTop.length === 0 && this.stationFormControl.value?.length) {
			pageConfig.q.selectedIdOnTop = [...this.stationFormControl.value];
		}
		pageConfig.q.filters = {
			facilityResourceType: this.facilityResourceType,
			status: true
		};

		pageConfig.q.searches = {
			title: search
		};

		if (this.departmentFormControl.value) pageConfig.q.filters.departmentIdUlids = this.departmentFormControl.value;
		if (this.hospitalFormControl.value) pageConfig.q.filters.parentMsoIdUlids = this.hospitalFormControl.value;

		if (!this.hospitalFormControl.value?.length && !this.departmentFormControl.value?.length) return of([]);
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };

		pageConfig.q.filters = { status: true };

		if (this.departmentFormControl.value) pageConfig.q.filters.departmentIdUlids = this.departmentFormControl.value;
		if (this.hospitalFormControl.value) pageConfig.q.filters.parentMsoIdUlids = this.hospitalFormControl.value;

		if (!this.hospitalFormControl.value?.length && !this.departmentFormControl.value?.length) return of([]);
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};

	public doctorAPIIntegration = (filter: any) => {
		if (this.serviceDateControl.value) {
			filter["service_date"] = parseDate(this.serviceDateControl.value, "YYYY-MM-DD", "DD-MM-YYYY");
		} else {
			delete filter["service_date"];
		}
		if (this.departmentFormControl.value?.length) {
			filter["department_uuid"] = this.departmentFormControl.value;
		} else {
			delete filter["department_uuid"];
		}
		if (this.stationFormControl.value?.length) {
			filter["station_uuid"] = this.stationFormControl.value;
		} else {
			delete filter["station_uuid"];
		}
		if (this.hospitalFormControl.value?.length) {
			filter["hospital_uuid"] = this.hospitalFormControl.value;
		} else {
			delete filter["hospital_uuid"];
		}

		return this.opdWrapperService.getAllDoctorOfDutyListForAutocomplete(filter);
	};

	private getFacilityResourceTypeEnum() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: facilityResp => {
					this.facilityResourceType = facilityResp.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
				}
			});
	}

	private getMsoTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.MSO_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const validMsoTypes = [MsoTypeEnum.HOSPITAL, MsoTypeEnum.CLINIC];

					this.msoTypes = response.items
						.filter(item => validMsoTypes.includes(item.label as MsoTypeEnum))
						.map(item => String(item.idInt));
					this.isHospitalReset = !this.isHospitalReset;
				}
			});
	}

	private getHolidayStatus() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.HOLIDAY_STATUS, [HolidayStatusEnum.ACTIVE])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => (this.holidayStatus = res.items.map(item => item.idInt))
			});
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
				}
			});
	}

	public hospitalSelectionChanges(data: any) {
		this.departmentFormControl.reset();
		this.stationFormControl.reset();
		this.doctorFormControl.reset();
		this.isDeptReset = !this.isDeptReset;
		this.isStationReset = !this.isStationReset;
		this.isDoctorReset = !this.isDoctorReset;
	}

	public departmentSelectionChanges(data: any) {
		this.stationFormControl.reset();
		this.doctorFormControl.reset();
		this.isStationReset = !this.isStationReset;
		this.isDoctorReset = !this.isDoctorReset;
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	public redirectToViewSchedule(staff: DoctorScheduleViewModel) {
		if (staff.isDoctor) {
			this.router.navigate(
				[`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/view-doctor-schedule/${staff.doctor_uuid}`],
				{ queryParams: { service_date: formatLocalDate(staff.service_date, DAYJS_DATE_FORMAT) } }
			);
			return;
		}

		this.router.navigate(
			[`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-staff-schedule/${staff.doctor_uuid}`],
			{ queryParams: { service_date: formatLocalDate(staff.service_date, DAYJS_DATE_FORMAT) } }
		);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("doctor_profile_pic", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "doctor_profile_pic",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("staff_name", {}, "appointmentManagement"),
				valueFieldPath: ["doctor_name"],
				fieldId: "doctor_name",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("license_no", {}, "appointmentManagement"),
				valueFieldPath: ["license_no"],
				fieldId: "license_no",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital_clinic", {}, "appointmentManagement"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "appointmentManagement"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "appointmentManagement"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_end_time", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "start_end_time",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("total_scheduled_apt", {}, "appointmentManagement"),
				valueFieldPath: ["appointment_count"],
				fieldId: "appointment_count",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "appointmentManagement"),
				valueFieldPath: null,
				fieldId: "action",
				show: true
			}
		];
	}
}
