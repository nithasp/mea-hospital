import {
	catchError,
	filter,
	finalize,
	forkJoin,
	map,
	Observable,
	of,
	startWith,
	Subject,
	switchMap,
	tap,
	timer
} from "rxjs";

import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	ElementRef,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { PaymentTypeDetailDialogWrapperComponent } from "@shared/components/wrapper/payment-type-detail-dialog-wrapper/payment-type-detail-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH_LG,
	DIALOG_WIDTH_XL,
	MODAL_WIDTH_SM,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { AppointmentStatusV2Enum } from "@shared/enums/appointment-status-v2.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import {
	formatLocalDateTime,
	getCurrentDateTime,
	getCurrentLocalDateTime,
	getCurrentNursingStation,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IAppointmentManagementFilters } from "@shared/models/interfaces/filters/IAppointmentManagementFilters";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import {
	AddUpdateViewAppointmentDetailDialogComponent,
	IAddUpdateViewAppointmentDetailDialogInput,
	MODE
} from "../shared/add-update-view-appointment-detail-dialog/add-update-view-appointment-detail-dialog.component";
import { AppointmentViewDrawerComponent } from "../shared/appointment-view-drawer/appointment-view-drawer.component";
import { CancelAppointmentDialogComponent } from "../shared/cancel-appointment-dialog/cancel-appointment-dialog.component";

import { ScheduleListHelper } from "./schedule-list.helper";
import { AppointmentManagementBulkUploadViewModel } from "@shared/models/view/appointment-management-bulk-upload.view";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { AppointmentHistoryLogComponent } from "../shared/appointment-history-log/appointment-history-log.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { AppointmentHistoryViewModel } from "@shared/models/view/appointment.view";

@Component({
	selector: "app-schedule-list",
	templateUrl: "./schedule-list.component.html",
	styleUrls: ["./schedule-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }, ScheduleListHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("appointmentDateTimeTemplate") private _appointmentDateTimeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("createDateTimeTemplate") private _createDateTimeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("profilePicTemplate") private _profilePictureTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("paymentTypeTemplate") private _paymentTypeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("paymentPlanTemplate") private _paymentPlanTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("noteTemplate") private _noteTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("statusTemplate") private _statusTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("viewActionTemplate") private _viewActionTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("aptIdAptTypeTemplate") private _aptIdAptTypeTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("hospitalClinicTemplate") private _hospitalClinicTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("departmentStationTemplate") private _departmentStationTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("unregisteredIconTemplate") private _unregisteredIconTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("doctorTemplate") private _doctorTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("diagnosisTemplate") private _diagnosisTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("investigationTemplate") private _investigationTemplate: TemplateRef<ElementRef<HTMLElement>>;
  @ViewChild("patientNameTemplate") private _patientNameTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("doctorSelect") private _doctorSelect: SelectComponent;
	@ViewChild("appointmentViewTemplate") private _appointmentViewTemplate: AppointmentViewDrawerComponent;
	@ViewChild("appointmentHistoryLog") _appointmentHistoryLogComponent: AppointmentHistoryLogComponent;

	protected appointmentScheduledList: any[];
	protected isFilterEmpty: boolean;
	protected triggerObs = true;
	// protected	columns: ITableColumn<any>[] = [];
	protected columns: any[] = [];
	protected errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_MANAGEMENT_SCHEDULED_LIST);
	protected totalItems: number = 0;
	protected isLoading: boolean;
	protected isFiltersLoading: boolean;
	protected filterConfigSearch: Array<IFilterConfig> = [];
	protected sessionFilterData: IFilterData;
	protected resetBtnFilter = { value: false };
	protected filterDateRangeFormControl = new FormControl();
	protected filterNurseStationControl: FormControl<string | null> = new FormControl<string | null>(null);
	protected filterDoctorStationControl: FormControl<string | null> = new FormControl<string | null>(null);
	protected nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			facilityResourceType: this._facilityResourceType,
			status: true
		};
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { status: true };
		return this._opdWrapperService.getAllDoctorListForAutocomplete(this._organizationUlid ?? "", pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() => this._scheduleListHelper.getComboFilter(this.isNurseView || this.isDoctorView))
	);

	protected readonly RegistrationStatusEnum = RegistrationStatusEnum;
	protected readonly PatientAppointmentStatusEnum = PatientAppointmentStatusEnum;
	protected readonly StatusEnum = StatusEnum;
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger
		})
	);

	private _pageConfig: IAppointmentManagementFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "created_at"
	};
	private _facilityResourceType: number | undefined;
	private _stationType: number | undefined;
	private _organizationUlid: string | undefined;
	private _triggerSearch$: Subject<void> = new Subject();
	private _defaultAppointmentStatusFilter: Array<number> = [];
	public isDoctorView: boolean = false;
	public isNurseView: boolean = false;

	isDownloadingDocument: boolean;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _utilityService: UtilityService,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _opdWrapperService: OpdWrapperService,
		private _masterDataService: MasterDataService,
		private _companyWrapperService: CompanyWrapperService,
		private _scheduleListHelper: ScheduleListHelper,
		private _matDialog: MatDialog,
		private _router: Router,
		private _activatedRoute: ActivatedRoute,
		private _sharedWrapperService: SharedWrapperService,
		private _authenticationService: AuthenticationService
	) {
		super();

		this.filterDateRangeFormControl.valueChanges
			.pipe(this.pickUntil())
			.subscribe((res: { begin: string; end: string }) => {
				delete this._pageConfig.appointment_date_range;

				if (!res) {
					this._triggerSearch$.next();
				}

				if (res?.begin && res?.end) {
					this._pageConfig.appointment_date_range = {
						type: "range",
						date_from: formatLocalDateTime(res?.begin, DAYJS_DATE_FORMAT),
						date_to: formatLocalDateTime(res?.end, DAYJS_DATE_FORMAT)
					};

					this._triggerSearch$.next();
				}
			});
		this.filterNurseStationControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this._pageConfig.station_uuid = res ?? undefined;
			this._triggerSearch$.next();
		});
		this.filterDoctorStationControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this._pageConfig.doctor_uuid = res ?? undefined;
			this._triggerSearch$.next();
		});
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.setDefaultPageV2(this._pageConfig);
		this._checkForPreviousFilters();
		this._setFilterConfigSearch();
		this._getFiltersCriteria();

		const currentUser = this._authenticationService.currentUser;

		this.isDoctorView = currentUser.medType.label === StaffTypeEnum.DOCTOR;
		this.isNurseView = currentUser.medType.label === StaffTypeEnum.NURSE;

		if (this.isDoctorView) {
			this._pageConfig.doctor_uuid = currentUser.staffIdUlid;
		}

		if (this.isNurseView || this.isDoctorView) {
			this._pageConfig.station_uuid = getCurrentNursingStation();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setBreadcrumbV2();
			this._setTableConfig();
			this._subscribeAppointmentScheduledList();
		}, TABLE_LOAD_DELAY);
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	protected handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected handleComboFilters(filtersData: any) {
		this._pageConfig.appointment_type = filtersData.appointmentType
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this._pageConfig.appointment_status = filtersData.scheduleStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this._pageConfig.hospital_uuid = filtersData.hospital ?? undefined;
		this._pageConfig.department_uuid = filtersData.department ?? undefined;
		this._pageConfig.patient_registration_status = filtersData.registrationStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this._pageConfig.appointment_confirm_status = filtersData.confirmationStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this._pageConfig.appointment_type = this._pageConfig.appointment_type?.length
			? this._pageConfig.appointment_type
			: undefined;
		this._pageConfig.appointment_status = this._pageConfig.appointment_status?.length
			? this._pageConfig.appointment_status
			: this._defaultAppointmentStatusFilter;
		this._pageConfig.patient_registration_status = this._pageConfig.patient_registration_status?.length
			? this._pageConfig.patient_registration_status
			: undefined;
		this._pageConfig.appointment_confirm_status = this._pageConfig.appointment_confirm_status?.length
			? this._pageConfig.appointment_confirm_status
			: undefined;

    this._pageConfig.medical_code_parent_id = filtersData?.medical_code_parent_id;
    this._pageConfig.medical_code_id = filtersData?.medical_code_id;
		this._pageConfig.page_no = 1;

		this._triggerSearch$.next();
	}

	protected pageFilterReset(event: any): void {
		this.resetBtnFilter = { value: true };
		this._pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			sort_as: "desc",
			sort_on: "appointment_date",
			appointment_status: this._defaultAppointmentStatusFilter
		};
		this.filterDateRangeFormControl = new FormControl(null);
		this.filterNurseStationControl.setValue(null);
		this.filterDoctorStationControl.setValue(null);
    if (this.isDoctorView) {
			this._pageConfig.doctor_uuid = this._authenticationService.currentUser.staffIdUlid;
		}

		if (this.isNurseView || this.isDoctorView) {
			this._pageConfig.station_uuid = getCurrentNursingStation();
		}
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected onTableRowClicked(row: any): void {}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected onEditAppointment(data?: AppointmentManagementViewModel, mode: MODE = MODE.UPDATE): void {
		if (data?.registrationStatusName === RegistrationStatusEnum.REGISTERED) {
			this._router.navigate([`../../existing-patient-appointment-info/${data.patientUuid}`], {
				relativeTo: this._activatedRoute,
				queryParams: {
					appointmentId: data.id
				}
			});
			return;
		}

		const inputData: IAddUpdateViewAppointmentDetailDialogInput = {
			facilityResourceType: this._facilityResourceType!,
			stationType: this._stationType!,
			organizationUlid: this._organizationUlid!,
			appointmentId: data?.id,
			registrationStatusId: data?.registrationStatusId!,
			patientUuid: data?.patientUuid!,
			mode,
			roomDetails: data?.room_details ?? null
		};

		this._matDialog
			.open(AddUpdateViewAppointmentDetailDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: inputData
			})
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe({
				next: (response: any) => {
					this._triggerSearch$.next();
					const message = this._translocoService.translate(
						"appointment_update_successfully",
						{},
						"appointmentManagement"
					);
					this._utilityService.showSnackBarCloseLabel(message);
				}
			});
	}

	protected onViewAppointment(data: AppointmentManagementViewModel): void {
		if (data?.registrationStatusName === RegistrationStatusEnum.REGISTERED) {
			this._router.navigate([`../../existing-patient-appointment-info/${data.patientUuid}`], {
				relativeTo: this._activatedRoute,
				queryParams: {
					appointmentId: data.id,
					isViewMode: true
				}
			});

			return;
		}

		this.onEditAppointment(data, MODE.VIEW);
	}

	protected onPrintAppointment(data: AppointmentManagementViewModel): void {
		this._matDialog.open(LanguagePrintModelComponent, {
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


	protected showHistoryLog(appointmentId: number) {
		this._appointmentHistoryLogComponent.toggleDrawer();
		this._appointmentHistoryLogComponent.isLoading = true;
		this._appointmentManagementWrapperService
			.getAppointmentHistoryLogs(appointmentId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
          this._appointmentHistoryLogComponent.isLoading = false;
          this._cdr.detectChanges();
        })
			)
			.subscribe({
				next: res => {
					this._appointmentHistoryLogComponent.historyLogList = this.formatHistoryLogs(res);
				},
        error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formatHistoryLogs(historyItemLogs: AppointmentHistoryViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		historyItemLogs.forEach((element: AppointmentHistoryViewModel) => {
			lists.push({
				title: `${element.updated_at} by ${element.rescheduled_by_name ?? "-"}`,
				columns: [
					{
						name: "",
						value: element
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}

	protected onCancelAppointment(data: AppointmentManagementViewModel): void {
		this._matDialog
			.open(CancelAppointmentDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: data.id
			})
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe({
				next: (response: any) => {
					this._triggerSearch$.next();
					const message = this._translocoService.translate(
						"appointment_cancel_successfully",
						{},
						"appointmentManagement"
					);
					this._utilityService.showSnackBarCloseLabel(message);
				}
			});
	}

	protected onColumnChange(column: ITableColumn<any>[]): void {
		// this.setUserPreference();
	}

	protected openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, data: any): void {
		if (selectedPaymentMethod.value !== PaymentTypeEnum.SELF_PAY_SHORT_CODE) {
			this._matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
				autoFocus: false,
				width: "898px",
				height: "405px",
				data: {
					patientId: data.idUlid,
					selectedPaymentMethod
				}
			});
		}
	}

	protected nurseStationSelectedChanges(data?: AutoCompleteOption<INurseStation>): void {
		this.filterDoctorStationControl.reset();
		this._doctorSelect.loadDataFromServer();
		this._triggerSearch$.next();
	}

	protected doctorSelectedChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this._triggerSearch$.next();
	}

	protected downloadDocument(): void {
		this.isDownloadingDocument = true;
		this._appointmentManagementWrapperService
			.downloadAppointmentXlsx({
				...this._pageConfig,
				page_size: 9999999,
				page_no: 1,
				sort_as: "desc",
				sort_on: "id"
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDownloadingDocument = false))
			)
			.subscribe({
				next: blob => {
					if (blob) {
						const url = window.URL.createObjectURL(blob);
						const link = document.createElement("a");
						link.href = url;
						link.download = "appointment_report.xlsx"; // File name that will be downloaded
						link.click();
						window.URL.revokeObjectURL(url);
					}
				},
				error: err => {
					console.log(err);
					this._utilityService.displayErrorSnackbar(err);
				}
			});
	}

	protected onAddNew(): void {
		this._router.navigateByUrl(
			`${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/scheduled/create-new-appointment`
		);
	}

	protected onConfirmAppointment(data: AppointmentManagementViewModel): void {
		if (data.isConfirmed) {
			return;
		}

		this.isLoading = true;

		this._appointmentManagementWrapperService
			.confirmAppointment(data.id, data.doctorUuid, data.doctorName)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					data.isConfirmed = 1;
					data.confirmedDateTime = getCurrentLocalDateTime("DD-MM-YYYY, HH:mm");

					const message = this._translocoService.translate(
						"appointment_update_successfully",
						{},
						"appointmentManagement"
					);
					this._utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("Appointment Management", {}, "breadcrumb"),
			items: [
				{
					label: this._translocoService.selectTranslate("appointment", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}`
				},
				{
					label: this._translocoService.selectTranslate("Appointment Management", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}`
				}
			]
		});
	}

	protected openBulkUploadDialog(): void {
		const tableColumns = this._scheduleListHelper.getBulkUploadTableColumnHeaders();

		this._matDialog
			.open(UploadedFilesListComponent, {
				autoFocus: false,
				width: "80%",
				height: "90%",
				maxHeight: "100vh",
				panelClass: "upload-files-list",
				data: {
					params: {
						module_name: "appointment"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this._getUploadedRecords,
					viewModalRef: this._appointmentViewTemplate,
					uploadFileCustomPath: "appointment/temp",
					deleteAllUploadedRecords: this._deleteAllUploadedRecords,
					deleteUploadedRecords: this._deleteUploadedRecords,
					uploadRecords: this._migrateUploadedRecordsToAppointment
				}
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this._triggerSearch$.next();
			});
	}

	protected appointmentViewDrawerActionEvent(event: {
		actionType: string;
		viewModalData: AppointmentManagementBulkUploadViewModel;
	}) {
		this._appointmentViewTemplate.toggleDrawer();
	}

	private _setFilterConfigSearch(): void {
		this.filterConfigSearch = this._scheduleListHelper.getFilterConfigSearch();
	}

	private _checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.APPOINTMENT_MANAGEMENT_SCHEDULED_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}

	private _setTableConfig(): void {
		this.columns = this._scheduleListHelper.getTableColumnHeaders(
			this._appointmentDateTimeTemplate,
			this._createDateTimeTemplate,
			this._profilePictureTemplate,
			this._paymentTypeTemplate,
			this._paymentPlanTemplate,
			this._noteTemplate,
			this._statusTemplate,
			this._viewActionTemplate,
			this._aptIdAptTypeTemplate,
			this._hospitalClinicTemplate,
			this._departmentStationTemplate,
			this._unregisteredIconTemplate,
			this._doctorTemplate,
			this._diagnosisTemplate,
			this._investigationTemplate,
      this._patientNameTemplate
		);
	}

	private _subscribeAppointmentScheduledList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._appointmentManagementWrapperService.getAppointmentList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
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
							this._cdr.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.appointmentScheduledList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	private _getFiltersCriteria(): void {
		this.isFiltersLoading = true;
		this.isLoading = true;

		forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES),
			this._companyWrapperService.getFirstCompanyDetails(),
			this._sharedWrapperService
				.getEnumTypeComboFilter({
					enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
				})
				.pipe(
					map(element =>
						element.filter(
							data =>
								data.label === AppointmentStatusV2Enum.SCHEDULED || data.label === AppointmentStatusV2Enum.RESCHEDULED
						)
					)
				)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isFiltersLoading = false;
					this._cdr.markForCheck();
				}),
				map(response => {
					return {
						facilityResourceType: response[0].items.find(
							value => value.label === FacilityResourceTypesEnum.NURSE_STATION
						)?.idInt,
						stationType: response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt,
						organizationUuid: response[2].idUlid,
						appointmentStatusComboFilterData: response[3].map(element => element.value) as Array<number>
					};
				})
			)
			.subscribe({
				next: res => {
					this._facilityResourceType = res.facilityResourceType;
					this._stationType = res.stationType;
					this._organizationUlid = res.organizationUuid;
					this._pageConfig.appointment_status = res.appointmentStatusComboFilterData;
					this._defaultAppointmentStatusFilter = res.appointmentStatusComboFilterData;

					this._triggerSearch$.next();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _printPatientAppointmentApi = (filters: { id: number; language: number }) => {
		return this._appointmentManagementWrapperService.printPatientAppointment(filters);
	};

	private _getUploadedRecords = (filters: any, fileId: number) => {
		return this._appointmentManagementWrapperService
			.getAppointmentUploadedRecords(filters, fileId)
			.pipe(this.pickFirstOrUntil());
	};

	private _migrateUploadedRecordsToAppointment = (fileId: number) => {
		return this._appointmentManagementWrapperService
			.migrateUploadedRecordsToAppointment(fileId)
			.pipe(this.pickFirstOrUntil());
	};

	private _deleteUploadedRecords = (moduleName: string, fileId: number, tempIds: number[]) => {
		return this._appointmentManagementWrapperService.deleteUploadedRecords(tempIds).pipe(this.pickFirstOrUntil());
	};

	private _deleteAllUploadedRecords = (moduleName: string, fileId: number, tempIds: number[]) => {
		return this._appointmentManagementWrapperService.deleteAllUploadedRecords(fileId).pipe(this.pickFirstOrUntil());
	};
}
