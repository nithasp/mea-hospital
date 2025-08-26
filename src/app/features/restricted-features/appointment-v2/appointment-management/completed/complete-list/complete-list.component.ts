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

import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { PaymentTypeDetailDialogWrapperComponent } from "@shared/components/wrapper/payment-type-detail-dialog-wrapper/payment-type-detail-dialog-wrapper.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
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
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import {
	formatLocalDateTime,
	getCurrentNursingStation,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { AppointmentManagementDetailForm } from "@shared/models/forms/appointment-management-detail.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IAppointmentManagementFilters } from "@shared/models/interfaces/filters/IAppointmentManagementFilters";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { AppointmentManagementPayload } from "@shared/models/payload/appointment-management.payload";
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

import { PatientAppointmentMainHelper } from "../../existing-patient-appointment-info/patient-appointment-main/patient-appointment-main.helper";
import {
	AddUpdateViewAppointmentDetailDialogComponent,
	IAddUpdateViewAppointmentDetailDialogInput,
	MODE
} from "../../scheduled/shared/add-update-view-appointment-detail-dialog/add-update-view-appointment-detail-dialog.component";
import { CancelAppointmentDialogComponent } from "../../scheduled/shared/cancel-appointment-dialog/cancel-appointment-dialog.component";

import { CompletedListHelper } from "./complete-list.helper";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { AppointmentHistoryLogComponent } from "../../scheduled/shared/appointment-history-log/appointment-history-log.component";
import { AppointmentHistoryViewModel } from "@shared/models/view/appointment.view";

interface StatusMap {
	[key: string]: StatusEnum;
}
@Component({
	selector: "app-complete-list",
	templateUrl: "./complete-list.component.html",
	styleUrls: ["./complete-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }, CompletedListHelper]
})
export class CompleteListComponent extends BaseComponent implements OnInit, AfterViewInit {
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

	constructor(
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private completeListHelper: CompletedListHelper,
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
		private _authenticationService: AuthenticationService
	) {
		super();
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
		this.filterNurseStationControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.pageConfig.station_uuid = res ?? undefined;
			this._triggerSearch$.next();
		});
		this.filterDoctorStationControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.pageConfig.doctor_uuid = res ?? undefined;
      this._triggerSearch$.next();
		});
	}

	private _facilityResourceType: number | undefined;
	private _stationType: number | undefined;
	private _organizationUlid: string | undefined;
	private _cancelSubject$: Subject<void> = new Subject();
	private _defaultAppointmentStatusFilter: Array<number> = [];
	private _triggerSearch$: Subject<void> = new Subject();

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_MANAGEMENT_COMPLETED_LIST);
	public pageConfig: IAppointmentManagementFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "updated_at"
	};
	public isLoading: boolean;
	public totalItems: number;
	public StatusEnum: StatusEnum;
	public PatientAppointmentStatusEnum: PatientAppointmentStatusEnum;
	filterDateRangeFormControl = new FormControl();
	filterNurseStationControl: FormControl<string | null> = new FormControl<string | null>(null);
	filterDoctorStationControl: FormControl<string | null> = new FormControl<string | null>(null);
	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;

	completedScheduledList: AppointmentManagementViewModel[];
	columns: any[] = []; // add viewModal
	isFilterEmpty: boolean;
	isFiltersLoading: boolean;
	pageNumber: any;

	statusColor: any;
	resetBtnFilter = { value: false };

	statusMapping: StatusMap = {
		missed: StatusEnum.missed,
		visited: StatusEnum.cyan,
		cancelled: StatusEnum.error
	};

	isDownloadingDocument: boolean;
	public isDoctorView: boolean = false;
	public isNurseView: boolean = false;

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit(): void {
		this.setDefaultPageV2(this.pageConfig);
		this.setFilterConfigSearch();
		this.getFiltersCriteria();
		this.checkForPreviousFilters();

		const currentUser = this._authenticationService.currentUser;

		this.isDoctorView = currentUser.medType.label === StaffTypeEnum.DOCTOR;
		this.isNurseView = currentUser.medType.label === StaffTypeEnum.NURSE;

		if(this.isDoctorView) {
			this.pageConfig.doctor_uuid = currentUser.staffIdUlid;
		}

		if(this.isNurseView || this.isDoctorView) {
			this.pageConfig.station_uuid = getCurrentNursingStation();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
      this.loadCompleteList();
		}, TABLE_LOAD_DELAY);
	}

	onPageReload() {
    this._triggerSearch$.next();
	}

	// loadCompleteList() {
	// 	this.isLoading = true;
	// 	this._cancelSubject$.next();

	// 	this.appointmentManagementWrapperService
	// 		.getAppointmentList(this.pageConfig)
	// 		.pipe(
	// 			takeUntil(this._cancelSubject$),
	// 			this.pickFirstOrUntil(),
	// 			finalize(() => {
	// 				this.isLoading = false;
	// 				this.cdrf.markForCheck();
	// 			})
	// 		)
	// 		.subscribe({
	// 			next: response => {
	// 				this.completedScheduledList = response.content ?? [];
	// 				this.totalItems = response.total_elements ?? 0;
	// 			},
	// 			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
	// 		});
	// }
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
					this.completedScheduledList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	getStatus(statusName: string): StatusEnum {
		return this.statusMapping[statusName] || StatusEnum.none;
	}

	public filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() => this.completeListHelper.getComboFilter(this.isNurseView || this.isDoctorView))
	);

	public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			facilityResourceType: this._facilityResourceType,
			status: true
		};
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this.cdrf.markForCheck();
			})
		);
	};

	nurseStationSelectedChanges(data?: AutoCompleteOption<INurseStation>): void {
		this.filterDoctorStationControl.reset();
		this.doctorSelect.loadDataFromServer();
		this._triggerSearch$.next();
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { status: true };

		return this.opdWrapperService.getAllDoctorListForAutocomplete(this._organizationUlid ?? "", pageConfig).pipe(
			finalize(() => {
				this.cdrf.markForCheck();
			})
		);
	};

	doctorSelectedChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
    this._triggerSearch$.next();
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerSearch$.next();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this._triggerSearch$.next();
	}

	handleFiltersSearch(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.APPOINTMENT_MANAGEMENT_COMPLETED_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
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
						{
							id: "id",
							displayValue$: this.translocoService.selectTranslate("appointment_id", {}, "appointmentManagement"),
							value: "appointmentId"
						},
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
						{
							id: "scheduled_by",
							displayValue$: this.translocoService.selectTranslate("schedule_by", {}, "appointmentManagement"),
							value: "scheduleBy"
						},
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
			}
		];
	}

	private getFiltersCriteria(): void {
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
					map(element =>
						element.filter(data =>
							[
								AppointmentStatusV2Enum.MISSED,
								AppointmentStatusV2Enum.CANCELLED,
								AppointmentStatusV2Enum.VISITED,
                AppointmentStatusV2Enum.REJECTED,
                AppointmentStatusV2Enum.REVOKED,

							].includes(data.label)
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
					this.pageConfig.appointment_status = res.appointmentStatusComboFilterData;
					this._defaultAppointmentStatusFilter = res.appointmentStatusComboFilterData;

          this._triggerSearch$.next();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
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

	pageFilterReset(filterData: IFilterData) {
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
    this.filterNurseStationControl.setValue(null);
    this.filterDoctorStationControl.setValue(null);
    if(this.isDoctorView) {
			this.pageConfig.doctor_uuid = this._authenticationService.currentUser.staffIdUlid;
		}

		if(this.isNurseView || this.isDoctorView) {
			this.pageConfig.station_uuid = getCurrentNursingStation();
		}
	}

	private setTableConfig(): void {
		this.columns = this.completeListHelper.getTableColumnHeaders(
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

	openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, data: any): void {
		if (selectedPaymentMethod.value !== PaymentTypeEnum.SELF_PAY_SHORT_CODE) {
			this.matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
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

	onViewAppointment(data: AppointmentManagementViewModel): void {
		if (data?.registrationStatusName === RegistrationStatusEnum.REGISTERED) {
			this.router.navigate([`../../existing-patient-appointment-info/${data.patientUuid}`], {
				relativeTo: this.activatedRoute,
				queryParams: {
					visitId: data.visitUuid,
					appointmentId: data.id,
					isViewMode: true
				}
			});

			return;
		}

		this.onReCreateAppointment(data, MODE.VIEW);
	}

	onReCreateAppointment(data?: AppointmentManagementViewModel, mode: MODE = MODE.CREATE): void {
		if (data?.registrationStatusName === RegistrationStatusEnum.REGISTERED) {
			// if (!data.visitUuid) {
			// 	return;
			// }

			const newFormGroup = new FormGroup(AppointmentManagementDetailForm.mapFromViewModel(data));
			newFormGroup.controls.appointmentStartTime.setValue(null);
			newFormGroup.controls.appointmentEndTime.setValue(null);
			newFormGroup.controls.appointmentDate.setValue(null);

			this._patientAppointmentMainHelper.setValue(
				AppointmentManagementPayload.mapFromFormModel(newFormGroup.value, data.registrationStatusId!, "") as any
			);

			this.router.navigate([`../../existing-patient-appointment-info/${data.patientUuid}`], {
				relativeTo: this.activatedRoute,
				queryParams: {
					visitId: data.visitUuid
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
			isRecreate: true,
			roomDetails: data?.room_details ?? null
		};

		this.matDialog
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
					const message = this.translocoService.translate(
						"appointment_update_successfully",
						{},
						"appointmentManagement"
					);
					this.utilityService.showSnackBarCloseLabel(message);
				}
			});
	}

	downloadDocument(): void {
		this.isDownloadingDocument = true;
		this.appointmentManagementWrapperService
			.downloadAppointmentXlsx({
				...this.pageConfig,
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
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	onAddNew(): void {
		this.router.navigateByUrl(
			`${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/scheduled/create-new-appointment`
		);
	}
	onColumnChange(column: ITableColumn<any>[]) {}
	onTableRowClicked(row: any) {}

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


  protected showHistoryLog(appointmentId: number) {
		this._appointmentHistoryLogComponent.toggleDrawer();
		this._appointmentHistoryLogComponent.isLoading = true;
		this.appointmentManagementWrapperService
			.getAppointmentHistoryLogs(appointmentId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
          this._appointmentHistoryLogComponent.isLoading = false;
          this.cdrf.detectChanges();
        })
			)
			.subscribe({
				next: res => {
					this._appointmentHistoryLogComponent.historyLogList = this.formatHistoryLogs(res);
				},
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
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

	onCancelAppointment(data: AppointmentManagementViewModel): void {
		this.matDialog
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
					const message = this.translocoService.translate(
						"appointment_cancel_successfully",
						{},
						"appointmentManagement"
					);
					this.utilityService.showSnackBarCloseLabel(message);
				}
			});
	}

	private _printPatientAppointmentApi = (filters: { id: number; language: number }) => {
		return this.appointmentManagementWrapperService.printPatientAppointment(filters);
	};
}
