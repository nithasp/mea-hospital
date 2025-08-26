import { AfterViewInit, Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig, IFilterGroupDateConfig } from '@shared/models/interfaces/computed/IFilter';
import { EMPTY, forkJoin, Observable, of, Subject, timer } from 'rxjs';
import { catchError, filter, finalize, map, startWith, switchMap, tap } from 'rxjs/operators';
import { ChangeDetectorRef } from '@angular/core';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { IAppointmentManagementFilters } from '@shared/models/interfaces/filters/IAppointmentManagementFilters';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { PatientAppointmentStatusEnum } from '@shared/enums/patient-appointment.enum';
import { AppointmentManagementViewModel } from '@shared/models/view/appointment-management.view';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { RequestedListHelper } from './requested.helper';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { FilterEnum } from '@shared/enums/filter.enum';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MatDialog } from '@angular/material/dialog';
import { AppointmentManagementWrapperService } from '@shared/services/local-services/wrapper/appointment-management-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { PatientAppointmentMainHelper } from '../../existing-patient-appointment-info/patient-appointment-main/patient-appointment-main.helper';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { AppointmentStatusV2Enum } from '@shared/enums/appointment-status-v2.enum';
import { RegistrationStatusEnum } from '@shared/enums/registration-status.enum';
import { SelectComponent } from '@ui/controls/select/select.component';
import { AppointmentHistoryLogComponent } from '../../scheduled/shared/appointment-history-log/appointment-history-log.component';
import { BaseComponent } from '@shared/components/base/base.component';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { formatDate, formatLocalDateTime, getCurrentNursingStation, hasFilterDataInSessionStorage, removeEmptyOrNullFromObject } from '@shared/functions';
import { AddUpdateViewAppointmentDetailDialogComponent, IAddUpdateViewAppointmentDetailDialogInput, MODE } from '../../scheduled/shared/add-update-view-appointment-detail-dialog/add-update-view-appointment-detail-dialog.component';
import { AppointmentManagementPayload } from '@shared/models/payload/appointment-management.payload';
import { AppointmentManagementDetailForm } from '@shared/models/forms/appointment-management-detail.form';
import { RequestAppointmentDialogComponent } from './add-update-request-appoinment-view.component/request-appointment-dialog/request-appointment-dialog.component';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { FacilityResourceTypesEnum } from '@shared/enums/facility-resource-types.enum';
import { NurseStationTypeEnum } from '@shared/enums/nurse-station-type.enum';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { ITableColumn } from '../../../../../../ui/tables/generic-table/model/generic-table.model';
import { LanguagePrintModelComponent } from '@shared/components/feature/language-print-model/language-print-model.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { INurseStation } from '@shared/models/interfaces/http/INurseStation';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';

@Component({
	selector: 'app-requested-list',
	templateUrl: './requested-list.component.html',
	styleUrls: ['./requested-list.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }, RequestedListHelper]
})
export class RequestedListComponent extends BaseComponent implements OnInit, AfterViewInit {
	msoTypes: any;
	onReCreateAppointment(_t113: any) {
		throw new Error('Method not implemented.');
	}
	private _stationType: number | undefined;
	private _organizationUlid: string;


	onTableRowClicked($event: any) {
		throw new Error('Method not implemented.');
	}

	openPaymentTypeDetailDialog($event: IChipSet, _t74: any) {
		throw new Error('Method not implemented.');
	}
	@ViewChild("appointmentDateTimeTemplate") appointmentDateTimeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("profilePicTemplate") profilePictureTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("paymentTypeTemplate") paymentTypeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("paymentPlanTemplate") paymentPlanTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("noteTemplate") noteTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("viewActionTemplate") viewActionTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("aptIDandNameTemplate") aptIDandNameTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("hospitalClinicTemplate") hospitalClinicTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("departmentStationTemplate") departmentStationTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("unregisteredIconTemplate") private unregisteredIconTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("diagnosisTemplate") diagnosisTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("investigationTemplate") private _investigationTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("patientNameTemplate") private _patientNameTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("appointmentHistoryLog") _appointmentHistoryLogComponent: AppointmentHistoryLogComponent;

	@ViewChild("doctorSelectTemplate") doctorSelect: SelectComponent;

	protected readonly AppointmentStatusV2Enum = AppointmentStatusV2Enum;

	protected readonly RegistrationStatusEnum = RegistrationStatusEnum;

	private _facilityResourceType: any;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "updated_at",
	};
	public isLoading: boolean;
	public totalItems: number;
	public StatusEnum: StatusEnum;
	public PatientAppointmentStatusEnum: PatientAppointmentStatusEnum;
	filterDateRangeFormControl = new FormControl();
	filterHospitalControl: FormControl<string | null> = new FormControl<string | null>(null);
	filterDoctorStationControl: FormControl<string | null> = new FormControl<string | null>(null);
	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	private _triggerSearch$: Subject<void> = new Subject();
	columns: any[] = [];
	isFilterEmpty: boolean;
	isFiltersLoading: boolean;
	pageNumber: any;

	statusColor: any;
	resetBtnFilter = { value: false };


	isDownloadingDocument: boolean;
	public isDoctorView: boolean = false;
	public isNurseView: boolean = false;
	private _defaultAppointmentStatusFilter: Array<number> = [];
	requestedScheduledList: any[];

	constructor(
		private _requestedListHelper: RequestedListHelper,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private _patientAppointmentMainHelper: PatientAppointmentMainHelper,
		private cdrf: ChangeDetectorRef,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private _authenticationService: AuthenticationService,
		private hospitalWrapperService: HospitalWrapperService,
	) {
		super()
		this.filterDateRangeFormControl.valueChanges
			.pipe(this.pickUntil())
			.subscribe((res: { begin: string; end: string }) => {
				delete this.pageConfig.appointment_date_range;

				if (!res) {
					this._triggerSearch$.next();
				}

				if (res?.begin && res?.end) {
					this.pageConfig.appointment_date_range = {
						type: "range",
						date_from: formatLocalDateTime(res?.begin, DAYJS_DATE_FORMAT),
						date_to: formatLocalDateTime(res?.end, DAYJS_DATE_FORMAT)
					};

					this._triggerSearch$.next();
				}
			});
		this.filterHospitalControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.pageConfig.hospital = res ?? undefined;
			this._triggerSearch$.next();
		});
		this.filterDoctorStationControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.pageConfig.doctor_uuid = res ?? undefined;
			this._triggerSearch$.next();
		});

	}

	ngOnInit(): void {
		this.setDefaultPageV2(this.pageConfig);
		this._getFiltersCriteria()
		this.setFilterConfigSearch();
		this.checkForPreviousFilters();

		const currentUser = this._authenticationService.currentUser;

		this.isDoctorView = currentUser.medType.label === StaffTypeEnum.DOCTOR;
		this.isNurseView = currentUser.medType.label === StaffTypeEnum.NURSE;

		if (this.isDoctorView) {
			this.pageConfig.doctor_uuid = currentUser.staffIdUlid;
		}

		if (this.isNurseView || this.isDoctorView) {
			this.pageConfig.station_uuid = getCurrentNursingStation();
		}
	}


	public filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() => this._requestedListHelper.getComboFilter(this.isNurseView || this.isDoctorView))
	);
	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.loadCompleteList();
		}, TABLE_LOAD_DELAY);
	}

	pageFilterReset(data: boolean) {
		if(!data) return;
		this.resetBtnFilter = { value: true };
		delete this.pageConfig.search_in;
		delete this.pageConfig.search_text;
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			sort_as: "desc",
			sort_on: "updated_at",
			appointment_status: this._defaultAppointmentStatusFilter
		};
		this.filterDateRangeFormControl = new FormControl(null);
		this.filterHospitalControl.setValue(null);
		this.filterDoctorStationControl.setValue(null);
		if (this.isDoctorView) {
			this.pageConfig.doctor_uuid = this._authenticationService.currentUser.staffIdUlid;
		}

		if (this.isNurseView || this.isDoctorView) {
			this.pageConfig.station_uuid = getCurrentNursingStation();
		}
	}

	nurseStationListApi(pageConfig: ICommonFilters, search: string): Observable<any> {

		const filters = {
			facilityResourceType: this._facilityResourceType,
			status: true
		};

		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this.cdrf.markForCheck();
			})
		);
	}

	hospitalSelectedChanges(data?: AutoCompleteOption<INurseStation>): void {

		this._triggerSearch$.next();
	}
	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("Appointment Management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}`
				},
				{
					label: this.translocoService.selectTranslate("Appointment Management", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}`
				}
			]
		});
	}
	private setFilterConfigSearch(): void {
		this.filterConfigSearch = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						// {
						//   id: "id",
						//   displayValue$: this.translocoService.selectTranslate("appointment_id", {}, "appointmentManagement"),
						//   value: "appointmentId"
						// },
						{
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "appointmentManagement"),
							value: "patientId"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "appointmentManagement"),
							value: "patientName"
						},
						{
							id: "doctor_name",
							displayValue$: this.translocoService.selectTranslate("doctor", {}, "appointmentManagement"),
							value: "doctor"
						},
						// {
						//   id: "scheduled_by",
						//   displayValue$: this.translocoService.selectTranslate("schedule_by", {}, "appointmentManagement"),
						//   value: "scheduleBy"
						// },
						{
							id: "citizen_id",
							displayValue$: this.translocoService.selectTranslate("citizen_id", {}, "appointmentManagement"),
							value: "citizenId"
						},
						{
							id: "patient_contact_number",
							displayValue$: this.translocoService.selectTranslate("contact_number", {}, "appointmentManagement"),
							value: "contactNumber"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.GROUP_DATE1,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					label$: this.translocoService.selectTranslate("create_date", {}, "appointmentManagement"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("Exact Date", {}, "opd"),
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "opd"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date", {}, "opd")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("Date Range", {}, "opd"),
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "opd"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "opd"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "opd")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			}
		];
	}
	public handleComboFilters(filtersData: any) {
		this.pageConfig.appointment_type = filtersData.appointmentType
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this.pageConfig.appointment_status = filtersData.scheduleStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this.pageConfig.hospital_uuid = filtersData.hospital ?? undefined;
		this.pageConfig.department_uuid = filtersData.department ?? undefined;
		this.pageConfig.patient_registration_status = filtersData.registrationStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this.pageConfig.appointment_confirm_status = filtersData.confirmationStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this.pageConfig.appointment_type = this.pageConfig.appointment_type?.length
			? this.pageConfig.appointment_type
			: undefined;
		this.pageConfig.appointment_status = this.pageConfig.appointment_status?.length
			? this.pageConfig.appointment_status
			: this._defaultAppointmentStatusFilter;
		this.pageConfig.patient_registration_status = this.pageConfig.patient_registration_status?.length
			? this.pageConfig.patient_registration_status
			: undefined;
		this.pageConfig.appointment_confirm_status = this.pageConfig.appointment_confirm_status?.length
			? this.pageConfig.appointment_confirm_status
			: undefined;

		this.pageConfig.medical_code_parent_id = filtersData?.medical_code_parent_id;
		this.pageConfig.medical_code_id = filtersData?.medical_code_id;
		this.pageConfig.page_no = 1;

		this._triggerSearch$.next();
	}
	private setTableConfig(): void {
		this.columns = this._requestedListHelper.getTableColumnHeaders(
			this.appointmentDateTimeTemplate,
			this.profilePictureTemplate,
			this.paymentTypeTemplate,
			this.paymentPlanTemplate,
			this.noteTemplate,
			this.statusTemplate,
			this.viewActionTemplate,
			this.aptIDandNameTemplate,
			this.hospitalClinicTemplate,
			this.departmentStationTemplate,
			this.unregisteredIconTemplate,
			this.diagnosisTemplate,
			this._investigationTemplate,
			this._patientNameTemplate
		);
	}
	loadCompleteList() {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>

					this.appointmentManagementWrapperService.getAppointmentList(this.pageConfig).pipe(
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
							this.cdrf.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					console.log(this.pageConfig);
					this.requestedScheduledList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	protected onViewAppointment(data: AppointmentManagementViewModel): void {

		this.onEditAppointment(data, MODE.VIEW);
	}

	protected onEditAppointment(data?: AppointmentManagementViewModel, mode: MODE = MODE.UPDATE): void {
		const inputData: any = {
			facilityResourceType: this._facilityResourceType!,
			stationType: this._stationType!,
			organizationUlid: this._organizationUlid!,
			appointmentId: data?.id,
			registrationStatusId: data?.registrationStatusId!,
			patientUuid: data?.patientUuid!,
			patientId: data?.patientId!,
			mode,
			stationUuid: data?.stationUuid!,
			departmentUuid: data?.departmentUuid!
		};

		this.matDialog
			.open(RequestAppointmentDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: inputData
			})
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe({
				next: (response: any) => {
					this._triggerSearch$.next();
					const message = this.translocoService.translate(
						"appointment_update_successfully",
						{},
						"appointmentManagement"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.loadCompleteList();
				}
			});
	}
	protected handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this.pageConfig);

		this.formatFilterParams(filterData);
	}
	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();


		if (filterData.groupDate1.selectedDateRange) {
			const fromDate = formatLocalDateTime(filterData.groupDate1.selectedDateRange.begin as string, DAYJS_DATE_FORMAT);
			const toDate = formatLocalDateTime(filterData.groupDate1.selectedDateRange.end as string, DAYJS_DATE_FORMAT);

			this.pageConfig.request_date_range = {
				type: "range",
				date_from: fromDate,
				date_to: toDate
			};
		} else if (filterData.groupDate1.selectedDate) {
			const date = formatLocalDateTime(filterData.groupDate1.selectedDate, DAYJS_DATE_FORMAT);
			this.pageConfig.request_date_range = {
				type: "exact",
				date: date,
			};
		}
		console.log(this.pageConfig);

		this._triggerSearch$.next();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}
	private checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.APPOINTMENT_MANAGEMENT_COMPLETED_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}
	private _getFiltersCriteria(): void {
		this.isFiltersLoading = true;
		this.isLoading = true;

		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES),
			this.companyWrapperService.getFirstCompanyDetails(),
			this.sharedWrapperService
				.getEnumTypeComboFilter({
					enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
				})
				.pipe(
					map((element: any[]) =>
						element.filter(
							data =>
								data.label === AppointmentStatusV2Enum.REQUESTED
						)
					)
				)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isFiltersLoading = false;
					this.cdrf.markForCheck();
				}),
				map(response => {
					return {
						facilityResourceType: response[0].items.find(
							(value: IMasterData) => value.label === FacilityResourceTypesEnum.NURSE_STATION
						)?.idInt,
						stationType: response[1].items.find((value: IMasterData) => value.label === NurseStationTypeEnum.OPD)?.idInt,
						organizationUuid: response[2].idUlid,
						appointmentStatusComboFilterData: response[3].map((element: { value: any; }) => element.value) as Array<number>
					};
				})
			)
			.subscribe({
				next: res => {
					this._facilityResourceType = res.facilityResourceType;
					this._stationType = res.stationType;
					this._organizationUlid = res.organizationUuid;
					this.pageConfig.appointment_status = res.appointmentStatusComboFilterData;
					this._defaultAppointmentStatusFilter = res.appointmentStatusComboFilterData;

					this._triggerSearch$.next();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerSearch$.next();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this._triggerSearch$.next();
	}

	protected onColumnChange(column: ITableColumn<any>[]): void {
		// this.setUserPreference();
	}
	onPrintAppointment(data: AppointmentManagementViewModel): void {
		this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this._printPatientAppointmentApi,
				filters: {
					id: data.id
				}
			}
		});
	}

	private _printPatientAppointmentApi = (filters: { id: number; language: number }) => {
		return this.appointmentManagementWrapperService.printPatientAppointment(filters);
	};
	protected hospitalListApi = (filter: any, search: string) => {
		filter.q = filter.q || {};

		filter.q.filters = filter.q.filters || {};
		filter.q.filters.status = true;

		filter.q.searches = { ...filter.q.searches, title: search };


		filter.q.filters.msoTypes = this.msoTypes;

		return this.hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(filter);
	};


}
