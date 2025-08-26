import { forkJoin, map, Observable, of, switchMap } from "rxjs";
import { finalize, tap } from "rxjs/operators";
import { saveAs } from "file-saver";
import { Moment } from "moment";

import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientDetailsModalComponent } from "@shared/components/feature/patient-details-modal/patient-details-modal.component";
import { PaymentTypeDetailDialogWrapperComponent } from "@shared/components/wrapper/payment-type-detail-dialog-wrapper/payment-type-detail-dialog-wrapper.component";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, PDF_MIME_TYPE, XLSX_MIME_TYPE } from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { AppointmentStatusEnum, OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { AppointmentTypeEnum } from "@shared/enums/appointment-type.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { OpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NationalityEnum } from "@shared/enums/nationality.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { OpdVisitQueueStatusEnum } from "@shared/enums/opd-visit-type.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { UserPreferenceEnum } from "@shared/enums/user-preference.enum";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { translateName } from "@shared/functions";
import {
	currentTimeZone,
	formatDate,
	formatLocalDateTime,
	getCurrentDateTime,
	getLocalUTCEndDateTime,
	getLocalUTCStartDateTime
} from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDoctorChangeStatus } from "@shared/functions/opd.function";
import {
	getCurrentNursingStation,
	getDefaultErrorHandlerConfig,
	getStationQueueIdUlid,
	isNullOrUndefined,
	setNullIfEmpty,
	setValuetoObject
} from "@shared/functions/utility.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { IOpdOrderCount, IPatientNewVisitStatus, IVisitStatus } from "@shared/models/interfaces/http/IAppointment";
import { IOPDVisitAddQueueData } from "@shared/models/interfaces/http/IOPDVisitQueue";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { OPDVisitAddQueuePayload } from "@shared/models/payload/opd-visit-queue-payload";
import { OpdAppointmentViewModel, PatientJourneyView } from "@shared/models/view/appointment.view";
import { OPDVisitQueueViewModel } from "@shared/models/view/opd-visit-queue.view";
import { Person } from "@shared/models/view/person.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { QueueWrapperService } from "@shared/services/local-services/wrapper/queue-wrapper-service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { OpdPatientListConnectorService } from "@shared/web-socket/connector/opd-patient-list-connector.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { PopoverComponent } from "@ui/popover/popover.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowClassFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { consultStatusEnum } from "../../../ipd/patient-management/consultation/consultation-list/consultation-list.component";
import { ScanPatientDialogComponent } from "../../../registration/patient-list/scan-patient-dialog/scan-patient-dialog.component";
import { QueueLabelEnum } from "../opd-patient-list-wrapper.component";
import { OpdSharedService } from "../opd-shared.service";

@Component({
	selector: "app-opd-patient-list",
	templateUrl: "./opd-patient-list.component.html",
	styleUrls: ["./opd-patient-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class OpdPatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("forwardToDoctor") forwardToDocPopover: PopoverComponent;
	@ViewChild("profilePicTemplate") profilePicTemplate: TemplateRef<any>;
	@ViewChild("citizenPassportTemplate") citizenPassportTemplate: TemplateRef<any>;
	@ViewChild("visitTypeTemplate") visitTypeTemplate: TemplateRef<any>;
	@ViewChild("phoneNumberTemplate") phoneNumberTemplate: TemplateRef<any>;
	@ViewChild("patientIdTemplate") patientIdTemplate: TemplateRef<any>;
	@ViewChild("visitAVVNTemplate") visitAVVNTemplate: TemplateRef<any>;
	@ViewChild("investigationTemplate") investigationTemplate: TemplateRef<any>;

	@ViewChild(MatPaginator) paginator!: MatPaginator;
	organizationId: string;
	currentStaffType: string;
	stationOrDoctorId: string;
	currentUserIdUlid: string;
	currentStaffId: string;
	selectedVisitId: string;
	isSuperAdmin: boolean;
	userPreferenceEnumType: UserPreferenceEnum;
	public severityEnum = SeverityEnum;

	scrollEnum = ScrollTypeEnum;
	opdVisitStatusEnum = OpdVisitStatusEnum;
	opdStaffTypeEnum = OpdStaffType;
	opdListType: OpdListTypeEnum = OpdListTypeEnum.ALL_PATIENTS;
	listingTile: ListingTileEnum;
	statusEnum = StatusEnum;
	appointmentStatusEnum = AppointmentStatusEnum;
	appointmentTypeEnum = AppointmentTypeEnum;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	userPreferenceEnum = UserPreferenceEnum;
	patientJourney: PatientJourneyView[] = [];
	functionRowClassFormatter: ITableRowClassFormatter;
	filterYesNoOptions: AutoCompleteOption<any>[] = [
		{
			id: true,
			data: null,
			value: "Yes"
		},
		{
			id: false,
			data: null,
			value: "No"
		}
	];
	outstandingPaymentOption: AutoCompleteOption<any>[] = [
		{
			id: true,
			data: null,
			value: "Paid"
		},
		{
			id: false,
			data: null,
			value: "Unpaid"
		}
	];
	medicalPackageOption: AutoCompleteOption<any>[] = [
		{
			id: true,
			data: null,
			value: "Active"
		},
		{
			id: false,
			data: null,
			value: "Inactive"
		}
	];
	esiScoreOptions: AutoCompleteOption<any>[] = [
		{
			id: 1,
			value: 1,
			data: null
		},
		{
			id: 2,
			value: 2,
			data: null
		},
		{
			id: 3,
			value: 3,
			data: null
		},
		{
			id: 4,
			value: 4,
			data: null
		},
		{
			id: 5,
			value: 5,
			data: null
		}
	];

	isDoctor = false;
	triggerObs = false;
	isLoading = true;
	isNextPageExist = false;
	hasWriteAccess = false;
	isDateFilterApplied = false;

	visitDateControl = new FormControl<string | null>(null);

	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				fromVisitDatetime: getLocalUTCStartDateTime(),
				toVisitDatetime: getLocalUTCEndDateTime()
			},
			searches: {},
			orSearches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	patientJourneyPageConfig: ICommonFilters = {
		q: {
			pageSize: 15
		},
		page: 1
	};

	paymentTypeChips: IChipSet[] = [{ id: "0", value: "0" }];

	appointmentData: OpdAppointmentViewModel[] = [];
	columns: ITableColumn<OpdAppointmentViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	totalPatientJourneyCount: number = 0;

	nurseVisitStatus: IMasterData[] = [];
	doctorVisitStatus: IMasterData[] = [];
	showLatestCheckedin: boolean = false;
	showNextQueue: boolean = false;
	showNextQueueVisitId: string;
	isShowNextQueueLoading = false;

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.OPD_PATIENT_LIST);
	consultationStatus: AutoCompleteOption<any>[];
	isUpdatingConsult: boolean;
	public queueStatusEnum = OpdVisitQueueStatusEnum;
	public opdPatientVisitList: OpdAppointmentViewModel[] = [];
	public queueInfoCounts: { label: string; count: number }[] = [];

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private companyWrapperService: CompanyWrapperService,
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private _queueWrapperService: QueueWrapperService,
		private cdRef: ChangeDetectorRef,
		private masterDataService: MasterDataService,
		private staffWrapperService: StaffWrapperService,
		private OPDRequestStateService: OPDRequestStateService,
		private patientManagementWrapperService: PatientManagementWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private opdPatientListConnectorService: OpdPatientListConnectorService,
		private sharedPatientResponseService: OpdSharedService,
		private cdf: ChangeDetectorRef
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit() {
		this.setStaffType();
		this.getCurrentStaffType();
		this.setRouteData();
		this.getNurseDoctorStatus();
		this.getCompanyDetails();
		this.visitDateControl.setValue(getCurrentDateTime());
		this.getEnumData();
	}

	onColumnChange(column: ITableColumn<any>[]) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.columns = this.setTableColumns();
			this.cdf.detectChanges();
			this.setFunctionRowClassFormatted();
		}, 50);
	}

	getCurrentStaffType() {
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
		this.opdPatientListConnectorService.initSocketConnection();
		this.initSocketListener();
	}

	override ngOnDestroy() {
		super.ngOnDestroy();
		this.opdPatientListConnectorService.closeConnection();
	}

	public initSocketListener(): void {
		this.opdPatientListConnectorService.listenCallQueue(res => {
			if (res?.data?.qin_id) {
				const queueData = OPDVisitQueueViewModel.mapForViewModel(res.data);
				this.appointmentData.map(_x =>
					_x.visit_queue?.qin_num == queueData.qin_num ? (_x.visit_queue = queueData) : _x
				);
				this.cdRef.detectChanges();
			}
		});

		this.opdPatientListConnectorService.listenHoldQueue(res => {
			if (res?.data?.qin_id) {
				const queueData = OPDVisitQueueViewModel.mapForViewModel(res.data);
				this.appointmentData.map(_x =>
					_x.visit_queue?.qin_num == queueData.qin_num ? (_x.visit_queue = queueData) : _x
				);
				this.cdRef.detectChanges();
			}
		});

		this.opdPatientListConnectorService.listenAddQueue(res => {
			if (res?.data?.qin_id) {
				const queueData = OPDVisitQueueViewModel.mapForViewModel(res.data);
				const index = this.appointmentData.findIndex(_x => _x.visitNumber == res?.data.qin_num);
				this.appointmentData.map(
					_x => (
						(_x.queueId = queueData.qin_id),
						_x.visit_queue?.qin_num == queueData.qin_num ? (_x.visit_queue = queueData) : _x
					)
				);
				this.appointmentData[index].queueId = queueData.qin_id;
				this.appointmentData[index].visit_queue = queueData;
				this.appointmentData[index].nurseCheckInDatetime = formatLocalDateTime(
					queueData.qin_timein,
					TIME_PAYLOAD_FORMAT
				);
				this.appointmentData[index].visitStatus = this.opdVisitStatusEnum.NURSE_CHECKED_IN;
				this.cdRef.detectChanges();
			}
		});

		this.opdPatientListConnectorService.listenAddQueueIndividual(res => {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("queue_added_successfully", {}, "opd")
			);
			// if (res?.data?.qin_id) {
			// 	const queueData = OPDVisitQueueViewModel.mapForViewModel(res.data);
			// 	const index = this.appointmentData.findIndex(_x => _x.visitNumber == res?.data.qin_num);
			// 	this.appointmentData.map(
			// 		_x => (
			// 			(_x.queueId = queueData.qin_id),
			// 			_x.visit_queue?.qin_num == queueData.qin_num ? (_x.visit_queue = queueData) : _x
			// 		)
			// 	);
			// 	this.appointmentData[index].queueId = queueData.qin_id;
			// 	this.appointmentData[index].visit_queue = queueData;
			// 	this.cdRef.detectChanges();
			// }
		});
	}

	onPageReload() {
		this.triggerObs = !this.triggerObs;
	}

	onResponseReceived(data: OpdAppointmentViewModel[]) {
		this.isLoading = false;
		this.appointmentData = data || [];
	}

	getPatientCount(orgId: string | undefined) {
		this.applyFilter();
		if (this.pageConfig.q.filters) {
			this.pageConfig.q.filters.loggedInStaffId = this.currentStaffId;
		}
		return this.opdWrapperService
			.getOpdPatientListCount(orgId as string, this.currentStaffType, this.pageConfig)
			.pipe(tap(response => (this.totalItems = response)));
	}

	openScanPatientDialog() {
		this.matDialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: qrId => {
					if (!qrId) return;
					this.handleQRFilterSearch(qrId);
				}
			});
	}

	handleQRFilterSearch(qrId: string) {
		this.pageConfig.page = 1;
		setValuetoObject(this.pageConfig, "q.orSearches.patientId", qrId);
		this.triggerObs = !this.triggerObs;
		this.cdRef.detectChanges();
	}

	onVisitDateChange(value: Moment) {
		const date = formatDate(value.toString(), DATE_PAYLOAD_FORMAT);
		delete this.pageConfig.q.filters?.nextQueueId;
		this.pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				filters: {
					...this.pageConfig.q.filters,
					fromVisitDatetime: getLocalUTCStartDateTime(date),
					toVisitDatetime: getLocalUTCEndDateTime(date)
				}
			}
		};
		this.triggerObs = !this.triggerObs;
		this.setPatientListFilter();
		this.showLatestCheckedin = false;
		this.showNextQueue = false;
	}

	onVisitDateReset() {
		delete this.pageConfig.q.filters?.nextQueueId;
		this.pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				filters: { ...this.pageConfig.q.filters, fromVisitDatetime: null, toVisitDatetime: null }
			}
		};
		this.triggerObs = !this.triggerObs;
		this.setPatientListFilter();
		this.showLatestCheckedin = false;
		this.showNextQueue = false;
	}

	setPatientListFilter() {
		// this.OPDRequestStateService.setPatientListFilter(this.pageConfig)
	}

	setFilterConfig() {
		this.filterConfig = [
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
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "opd"),
							value: "Patient ID"
						},
						{
							id: "firstName",
							displayValue$: this.translocoService.selectTranslate("First Name", {}, "opd"),
							value: "First Name"
						},
						{
							id: "middleName",
							displayValue$: this.translocoService.selectTranslate("Middle Name", {}, "opd"),
							value: "Middle Name"
						},
						{
							id: "lastName",
							displayValue$: this.translocoService.selectTranslate("Last Name", {}, "opd"),
							value: "Last Name"
						},
						{
							id: "citizenId",
							displayValue$: this.translocoService.selectTranslate("Citizen ID", {}, "opd"),
							value: "Citizen ID"
						},
						{
							id: "passport",
							displayValue$: this.translocoService.selectTranslate("Passport", {}, "opd"),
							value: "Passport"
						},
						{
							id: "nonThaiId",
							displayValue$: this.translocoService.selectTranslate("Non-Thai ID", {}, "opd"),
							value: "Non-Thai ID"
						},
						{
							id: "vnAn",
							displayValue$: this.translocoService.selectTranslate("VN/AN", {}, "opd"),
							value: "VN/AN"
						},
						{
							id: "appointmentId",
							displayValue$: this.translocoService.selectTranslate("Appointment ID", {}, "opd"),
							value: "Appointment ID"
						},
						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "opd"),
							value: "Employee ID"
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
					label$: this.translocoService.selectTranslate("Visit Date", {}, "opd"),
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
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT2,
				type: "autocomplete",
				config: {
					type: MasterDataEnum.GENDER,
					placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
					headerText$: this.translocoService.selectTranslate("Sex", {}, "opd"),
					multiple: true,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT3,
				type: "autocomplete",
				config: {
					type: MasterDataEnum.VISIT_STATUS,
					placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
					headerText$: this.translocoService.selectTranslate("Status", {}, "opd"),
					multiple: true,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT4,
				type: "autocomplete",
				config: {
					type: MasterDataEnum.VISIT_TYPES,
					placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
					headerText$: this.translocoService.selectTranslate("Visit Type", {}, "opd"),
					multiple: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					options: this.outstandingPaymentOption,
					placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
					headerText$: this.translocoService.selectTranslate("Outstanding Payment", {}, "opd"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					options: this.medicalPackageOption,
					placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
					headerText$: this.translocoService.selectTranslate("Medical Package", {}, "opd"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
				type: "autocomplete",
				config: {
					options: this.esiScoreOptions,
					placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
					headerText$: this.translocoService.selectTranslate("ESI Score", {}, "opd"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			}
		];
	}

	getNurseDoctorStatus() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_VISIT_STATUS),
			this.masterDataService.getMasterTypes(MasterDataEnum.DOCTOR_VISIT_STATUS)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.nurseVisitStatus = response[0].items || [];
					this.doctorVisitStatus = response[1].items || [];
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	applyFilter() {
		const visitStatues = this.currentStaffType === OpdStaffType.NURSE ? this.nurseVisitStatus : this.doctorVisitStatus;
		let staffStatus;

		if (this.opdListType === OpdListTypeEnum.ALL_PATIENTS) {
			const opdStatuses: string[] = [
				VisitStatusEnum.PENDING,
				VisitStatusEnum.IN_PROGRESS,
				VisitStatusEnum.CHECKED_IN,
				VisitStatusEnum.WAITING_COMPLETE,
				VisitStatusEnum.COMPLETED,
				VisitStatusEnum.CANCELLED
			];

			const visitStatusId = visitStatues?.filter(item => opdStatuses.includes(item.label)).map(_x => _x.idInt);

			staffStatus =
				this.currentStaffType === OpdStaffType.NURSE
					? { nurseVisitStatuses: visitStatusId }
					: { doctorVisitStatuses: visitStatusId };
		} else if (this.opdListType === OpdListTypeEnum.COMPLETED) {
			const visitStatusId = visitStatues
				?.filter(item => item.label === VisitStatusEnum.COMPLETED || item.label === VisitStatusEnum.CANCELLED)
				.map(_x => _x.idInt);
			staffStatus =
				this.currentStaffType === OpdStaffType.NURSE
					? { nurseVisitStatuses: visitStatusId }
					: { doctorVisitStatuses: visitStatusId };
		} else {
			const visitStatusId = visitStatues?.filter(item => item.label === this.opdListType);
			staffStatus =
				this.currentStaffType === OpdStaffType.NURSE
					? { nurseVisitStatus: visitStatusId?.[0]?.idInt }
					: { doctorVisitStatus: visitStatusId?.[0]?.idInt };
		}
		const currentUserId =
			this.currentStaffType === OpdStaffType.NURSE
				? { nsIdUlid: !this.isSuperAdmin ? null : null }
				: { primaryDoctorIdUlid: !this.isSuperAdmin ? this.currentUserIdUlid : null };
		this.pageConfig = {
			...this.pageConfig,
			q: { ...this.pageConfig.q, filters: { ...this.pageConfig.q.filters, ...staffStatus, ...currentUserId } }
		};

		this.initializeDefaultQueueInfoCounts(this.pageConfig);
	}

	getPatientList(orgId: string | undefined) {
		this.applyFilter();
		this.isLoading = true;
		if (this.pageConfig.q.filters) {
			this.pageConfig.q.filters.loggedInStaffId = this.currentStaffId;
		}
		return this.opdWrapperService.getOpdPatientList(orgId as string, this.currentStaffType, this.pageConfig).pipe(
			switchMap(patientListResponse => {
				this.mapChangeDoctorStatus(patientListResponse.items);
				const patientVisitIdUlids = patientListResponse.items.map(item => item.visitIdUlid);
				const patientIdUlids = patientListResponse.items.map(item => item.patientIdUlid);
				const orderCountPageConfig: { visit_uuids: string[] } = { visit_uuids: patientVisitIdUlids };
				const isExistingPatientPageConfig: ICommonFilters = { q: { filters: { patientIdUlids: patientIdUlids } } };
				if (
					!isExistingPatientPageConfig.q.filters?.patientIdUlids?.length &&
					!orderCountPageConfig.visit_uuids?.length
				) {
					return of();
				}
				// return of(
				// 	this.getOrderCount(orderCountPageConfig, patientListResponse),
				// 	this.getExistingPatient(isExistingPatientPageConfig, patientListResponse)
				// );
				return forkJoin([
					this.getOrderCount(orderCountPageConfig, patientListResponse),
					this.getExistingPatient(isExistingPatientPageConfig, patientListResponse),
					this.getQueueDetails(patientListResponse)
				]).pipe(
					map(([orderCountResult, existingPatientResult, queueResult]) => {
						if (orderCountResult?.length) {
							patientListResponse = this.mapOrderCount(orderCountResult, patientListResponse);
						}

						if (existingPatientResult?.length) {
							patientListResponse = this.mapExistingPatientStatus(existingPatientResult, patientListResponse);
						}

						if (queueResult?.length) {
							patientListResponse = this.mapQueueInformation(queueResult, patientListResponse);
							this.sharedPatientResponseService.setPatientListResponse(patientListResponse);
						}
						this.opdPatientVisitList = patientListResponse.items;

						this.pageConfig.page = Number(patientListResponse.pageIndex) ?? this.pageConfig.page;
						return patientListResponse;
					})
				);
			})
			// ,
			// mergeAll()
		);
	}

	getOrderCount(orderCountPageConfig: { visit_uuids: string[] }, items: IPageableData<OpdAppointmentViewModel>) {
		return this.opdWrapperService.getVisitOrderCount(orderCountPageConfig);
	}

	getExistingPatient(isExistingPatientPageConfig: ICommonFilters, items: IPageableData<OpdAppointmentViewModel>) {
		return this.opdWrapperService.getNewExistingPatientTag(isExistingPatientPageConfig);
	}

	getQueueDetails(items: IPageableData<OpdAppointmentViewModel>) {
		return this._queueWrapperService.getQueueDetails(items.items.map(_x => _x.visitNumber));
	}

	mapChangeDoctorStatus(patientListArray: OpdAppointmentViewModel[]) {
		patientListArray.forEach(item => {
			item.doctorStatusIcon = getDoctorChangeStatus(item.visitStatus);
		});
	}

	mapExistingPatientStatus(
		existingPatientStatus: IPatientNewVisitStatus[],
		items: IPageableData<OpdAppointmentViewModel>
	) {
		existingPatientStatus.forEach(item => {
			const patient = items.items.find(element => element.patientIdUlid === item.patientIdUlid);
			if (patient) patient.isNewCase = item.isNew;
		});
		return items;
	}

	private mapQueueInformation(queueStatus: OPDVisitQueueViewModel[], items: IPageableData<OpdAppointmentViewModel>) {
		queueStatus.forEach(item => {
			const queue = items.items.find(element => element.visitNumber == item.qin_num);
			if (queue) queue.visit_queue = item;
		});
		return items;
	}

	mapOrderCount(orderCountDetails: IOpdOrderCount[], items: IPageableData<OpdAppointmentViewModel>) {
		orderCountDetails.forEach(item => {
			const patient = items.items.find(element => element.visitIdUlid === item.visit_uuid);
			if (patient) {
				patient.labTotalOrderCount = item.lab.total;
				patient.labProcessedOrderCount = item.lab.reported;
				patient.radioProcessedOrderCount = item.radiology.reported;
				patient.radioTotalOrderCount = item.radiology.total;
			}
		});
		return items;
	}

	getOrderStatusAndIcon(totalOrderCount: number | null, processedOrderCount: number | null): [StatusEnum, string] {
		if (isNullOrUndefined(totalOrderCount) || (totalOrderCount !== 0 && processedOrderCount === 0)) {
			return [StatusEnum.neutral, "status"];
		} else if (processedOrderCount !== totalOrderCount) {
			return [StatusEnum.danger, "time"];
		} else {
			return [StatusEnum.cyan, "check"];
		}
	}

	pageChanged(data: PageEvent) {
		delete this.pageConfig.q.filters?.nextQueueId;
		this.showLatestCheckedin = false;
		this.showNextQueue = false;

		this.setFilterPage(this.pageConfig, data);
		this.triggerObs = !this.triggerObs;
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.triggerObs = !this.triggerObs;
	}

	updatedColumn(data: ITableColumn<any>[]) {
		this.columns = data || this.setTableColumns() || [];
		this.cdf.detectChanges();
		this.setFunctionRowClassFormatted();
	}

	handleCheckIn(data: OpdAppointmentViewModel, index: number) {
		data.isCheckingIn = true;
		this.opdWrapperService
			.checkInPatient(data.appointmentIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (data.isCheckingIn = false))
			)
			.subscribe({
				next: response => {
					this.appointmentData[index] = response;
					this.cdRef.detectChanges();
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Checked in successfully", {}, "opd")
					);
					this.sharedPatientResponseService.triggerQueueDataReload();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onDoctorChangeClick(data: OpdAppointmentViewModel) {
		this.selectedVisitId = data?.visitIdUlid;
	}

	setSelectedVisitId(data: OpdAppointmentViewModel) {
		this.selectedVisitId = data?.visitIdUlid;
	}

	public queueActionEvent(event: { type: "call" | "hold" | "resume" }, data: OpdAppointmentViewModel) {
		switch (event.type) {
			case "call":
				this.opdPatientListConnectorService.sendCallQueue({ vn: data.visitNumber });
				this.utilityService.showSnackBarCloseLabel(this.translocoService.translate("queue_call_requested", {}, "opd"));
				break;
			case "hold":
				this.opdPatientListConnectorService.sendHoldQueue({ qin_num: data.visitNumber });
				this.utilityService.showSnackBarCloseLabel(this.translocoService.translate("queue_hold_requested", {}, "opd"));
				break;
			case "resume":
				this.opdPatientListConnectorService.sendCallQueue({ vn: data.visitNumber });
				this.utilityService.showSnackBarCloseLabel(
					this.translocoService.translate("queue_resume_requested", {}, "opd")
				);
				break;
		}
		this.initializeDefaultQueueInfoCounts(this.pageConfig);
	}

	patientDetailsDialog(patientVisitDetails: OpdAppointmentViewModel) {
		if (patientVisitDetails.isConcealPatient) {
			return;
		}
		this.matDialog.open(PatientDetailsModalComponent, {
			autoFocus: false,
			width: "900px",
			height: "462px",
			data: {
				patientId: patientVisitDetails?.patientIdUlid,
				visitData: [patientVisitDetails],
				currentLanguage: this.translocoService.getActiveLang(),
				showFooter: true
			}
		});
	}

	paymentDetailsDialog(selectedPaymentMethod: IChipSet, patientId: string) {
		if (selectedPaymentMethod.value !== PaymentTypeEnum.SELF_PAY_SHORT_CODE) {
			this.matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
				autoFocus: false,
				width: "898px",
				height: "405px",
				data: {
					patientId: patientId,
					selectedPaymentMethod
				}
			});
		}
	}

	public navigateToPatientData(data: OpdAppointmentViewModel) {
		if (data.visitType == this.appointmentTypeEnum.CONSULT && data.visitOrigin?.label == VisitTypeEnum.IPD) {
			const ipdModuleLink = this.router.url.includes(MAIN_MENU_ROUTES.nurseOpd)
				? MAIN_MENU_ROUTES.ipdNurse
				: MAIN_MENU_ROUTES.ipdDoctor;
			const ipdModuleSubLink = this.router.url.includes(MAIN_MENU_ROUTES.nurseOpd)
				? SUB_MENU_ROUTES.ipdNursePatientList
				: SUB_MENU_ROUTES.ipdDoctorPatientList;
			this.router.navigate([`/${ipdModuleLink}/${ipdModuleSubLink}/${data.patientIdUlid}/${data.admitRequestId}`], {
				queryParams: {
					visitId: data.ipdPatientVisitUuid,
					consultId: data.consultantId,
					opd: data.visitIdUlid,
					ipdVistUUid: data.ipdPatientVisit.visitIdUlid
				}
			});
		} else {
			data?.visitType === "Consult";
			let visitId = data.visitIdUlid;
			let parentVisitId;
			if (
				data.visitType == this.appointmentTypeEnum.CONSULT &&
				data.visitOrigin?.label == VisitTypeEnum.OPD &&
				data.opdPatientVisitUuid
			) {
				visitId = data.opdPatientVisitUuid;
				parentVisitId = data.visitIdUlid;
			}
			this.router.navigate([`../../patient-list/${data.patientIdUlid}`], {
				relativeTo: this.activatedRoute,
				queryParams: { visitId, parentVisitId }
			});
		}
	}

	public patientCheckInn(data: OpdAppointmentViewModel) {
		data.isCheckInPatient = true;
		this.opdWrapperService
			.patientCheckInn(data?.visitIdUlid as string, this.currentStaffType, getStationQueueIdUlid() as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					data.isCheckInPatient = false;
					this.cdf.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					this.updateConsultation(data.consultantId);
					data.nurseCheckInDatetime = formatLocalDateTime(response.nurseCheckInDatetime, TIME_PAYLOAD_FORMAT);
					const addQueueData: IOPDVisitAddQueueData = {
						name: translateName(data.patientData, "en"),
						vn: data.visitNumber + "",
						id: data.patientId,
						language: data.nationality == NationalityEnum.THAILAND ? "Th-gb" : "en-us",
						patientUUid: data.patientIdUlid
					};

					const mappedPayload = OPDVisitAddQueuePayload.mapFromDataModel(addQueueData, getCurrentNursingStation());

					if (this.currentStaffType == OpdStaffType.NURSE) {
						this.opdPatientListConnectorService.sendAddQueue(mappedPayload);
						data.visitStatus = this.opdVisitStatusEnum.NURSE_CHECKED_IN;
						this.cdRef.detectChanges();
					}
					if (this.currentStaffType == OpdStaffType.DOCTOR) {
						this.navigateToPatientData(data);
					}
					this.initializeDefaultQueueInfoCounts(this.pageConfig);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	bifurcateColumns(): string[] {
		const excludedColumns: string[] = ["action", "profilePic"];
		const currentSelectedColumn = this.columns
			.filter(item => item.show && !excludedColumns.includes(item.fieldId as string))
			.map(i => i.fieldId) as string[];
		const citizenIndex = currentSelectedColumn.findIndex(i => i === "citizenId");
		if (citizenIndex > -1) {
			currentSelectedColumn.splice(citizenIndex, 1, "citizenId", "passport");
		}
		const labIndex = currentSelectedColumn.findIndex(i => i === "lab");
		if (labIndex > -1) {
			currentSelectedColumn.splice(labIndex, 1, "lab", "x-ray");
		}
		return currentSelectedColumn;
	}

	onExcelPdfExport(isPdf = false) {
		const endpoint = `organizations/${this.organizationId}/opd-${this.currentStaffType}-patients`;
		const columns = this.bifurcateColumns();
		// if(isPdf && columns.length > 10) {
		// 	this.utilityService.showSnackBarCloseLabel(this.translocoService.translate(`Maximum 10 columns can be selected`, {} , 'opd'))
		// }
		const pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				downloadXlsx: !isPdf,
				downloadPdf: isPdf,
				exportFields: columns,
				metaData: { timezone: currentTimeZone() }
			}
		};
		this.masterDataService
			.getDocuments(isPdf ? PDF_MIME_TYPE : XLSX_MIME_TYPE, endpoint, pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					saveAs(response, this.opdListType);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onLatestCheckedIn() {
		this.showLatestCheckedin = true;
		const pageIndex = Math.ceil(this.totalItems / (this.pageConfig?.q?.pageSize as number));
		const data: PageEvent = {
			length: this.totalItems,
			pageIndex: pageIndex - 1,
			pageSize: this.pageConfig?.q?.pageSize as number
		};
		// this.pageConfig.page = pageIndex;
		this.pageChanged(data);
	}

	public onClickedNextQueue() {
		this.isShowNextQueueLoading = true;

		this._queueWrapperService
			.getNextQueueDetails()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isShowNextQueueLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.pageConfig.q.filters = {
						nextQueueId: [response?.qin_num?.toString()]
					};
					this.showNextQueue = true;
					this.showNextQueueVisitId = response?.qin_num;
					this.handlePageOnFiltersChange(this.pageConfig);
					this.triggerObs = !this.triggerObs;
					this.opdPatientListConnectorService.sendNextQueue({
						vn: response.qin_num,
						user_name: response.qin_user_name,
						last_called: response.last_called_at_string
					});
					this.cdRef.detectChanges();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	handleIsFilterEmpty(data: boolean) {
		this.isFilterEmpty = data;
	}

	setUserPreferenceEnum(): UserPreferenceEnum {
		const staffType = this.currentStaffType === OpdStaffType.NURSE ? "Nurse" : "Doctor";
		let listingTile = this.opdListType;
		if (this.opdListType === OpdListTypeEnum.ALL_PATIENTS) {
			listingTile = "Patients" as OpdListTypeEnum;
		} else if (this.opdListType === OpdListTypeEnum.CHECK_IN) {
			listingTile = "Checked-In" as OpdListTypeEnum;
		} else if (this.opdListType === OpdListTypeEnum.IN_PROGRESS) {
			listingTile = "In-Progress" as OpdListTypeEnum;
		}
		return `OPD ${staffType} ${listingTile} Listing` as UserPreferenceEnum;
	}

	handleFilters(filterData: IFilterData) {
		if (this.isFilterEmpty) {
			this.isDateFilterApplied = false;
		}
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		let fromVisitDate: string | null = null;
		let toVisitDate: string | null = null;
		if (filterData.groupDate1.selectedDateRange) {
			this.isDateFilterApplied = true;
			fromVisitDate = getLocalUTCStartDateTime(filterData.groupDate1.selectedDateRange.begin as string);
			toVisitDate = getLocalUTCEndDateTime(filterData.groupDate1.selectedDateRange.end as string);
		} else if (filterData.groupDate1.selectedDate) {
			this.isDateFilterApplied = true;
			const date = formatDate(filterData.groupDate1.selectedDate, DATE_PAYLOAD_FORMAT);
			fromVisitDate = getLocalUTCStartDateTime(date);
			toVisitDate = getLocalUTCEndDateTime(date);
		} else {
			if (this.visitDateControl.value) {
				const date = formatDate(this.visitDateControl.value as string, DATE_PAYLOAD_FORMAT);
				fromVisitDate = getLocalUTCStartDateTime(date);
				toVisitDate = getLocalUTCEndDateTime(date);
			} else {
				fromVisitDate = null;
				toVisitDate = null;
			}
			this.isDateFilterApplied = false;
		}

		this.pageConfig.q.orSearches = {
			patientId: selectedItems.includes("id") ? modifiedSearchText : null,
			firstName: selectedItems.includes("firstName") ? modifiedSearchText : null,
			firstName_th: selectedItems.includes("firstName") ? modifiedSearchText : null,
			lastName: selectedItems.includes("lastName") ? modifiedSearchText : null,
			lastName_th: selectedItems.includes("lastName") ? modifiedSearchText : null,
			middleName: selectedItems.includes("middleName") ? modifiedSearchText : null,
			middleName_th: selectedItems.includes("middleName") ? modifiedSearchText : null,
			firstLastName:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			firstLastName_th:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null,
			passport: selectedItems.includes("passport") ? modifiedSearchText : null,
			nonThaiId: selectedItems.includes("nonThaiId") ? modifiedSearchText : null,
			appointmentId: selectedItems.includes("appointmentId") ? modifiedSearchText : null,
			visitId: selectedItems.includes("vnAn") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null
		};

		this.pageConfig.q.filters = {
			paymentTypes: (filterData.autocompleteMasterInput1 as number[]) || [],
			esiScore: (filterData.autocompleteInput3 as number[]) || undefined,
			hasMedicalPackage: (filterData.autocompleteInput2 as boolean) || undefined,
			isBillPaid: (filterData.autocompleteInput1 as boolean) || undefined,
			visitStatuses: (filterData.autocompleteMasterInput3 as number[]) || [],
			visitType: (filterData.autocompleteMasterInput4 as number) || undefined,
			gender: (filterData.autocompleteMasterInput2 as number[]) || [],
			fromVisitDatetime: fromVisitDate,
			toVisitDatetime: toVisitDate
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.sharedPatientResponseService.triggerQueueDataReload();
		this.triggerObs = !this.triggerObs;

		this.initializeDefaultQueueInfoCounts(this.pageConfig);
	}

	setTableColumns(): ITableColumn<OpdAppointmentViewModel>[] {
		return [
			//@ts-ignore
			{
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "opd"),
				valueFieldPath: null,
				fieldId: "patientId",
				cellTemplate: this.patientIdTemplate,
				sortable: true,
				showExpand: true,
				show: true,
				disabled: true,
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "opd"),
				valueFieldPath: ["visitNumber"],
				fieldId: "visitNumber",
				cellTemplate: this.visitAVVNTemplate,
				sortable: true,
				show: true,
				showExpand: true,
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Employee ID", {}, "opd"),
				valueFieldPath: ["employeeId"],
				fieldId: "employeeId",
				sortable: true,
				showExpand: true,
				show: true,
				disabled: true,
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Profile Pic", {}, "opd"),
				valueFieldPath: null,
				fieldId: "profilePic",
				cellTemplate: this.profilePicTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "opd"),
				valueFieldPath: null,
				fieldId: "patientName",
				sortable: true,
				show: true,
				disabled: true,
				minWidth: "175px",
				width: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Visit Type", {}, "opd"),
				valueFieldPath: null,
				fieldId: "visitType",
				cellTemplate: this.visitTypeTemplate,
				sortable: true,
				minWidth: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Investigation", {}, "opd"),
				valueFieldPath: null,
				fieldId: "investigation",
				cellTemplate: this.investigationTemplate,
				sortable: false,
				minWidth: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Arrived By", {}, "opd"),
				valueFieldPath: null,
				fieldId: "arrivedBy"
			},
			{
				multiColumnLabel: this.translocoService.selectTranslate(["Citizen ID/ Passport"], {}, "opd"),
				valueFieldPath: null,
				cellTemplate: this.citizenPassportTemplate,
				fieldId: "citizenId",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Non Thai ID Card", {}, "opd"),
				valueFieldPath: ["nonThaiId"],
				fieldId: "nonthaiId",
				sortable: true,
				minWidth: "140px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Telephone No.", {}, "opd"),
				valueFieldPath: null,
				fieldId: "telephone",
				sortable: true,
				cellTemplate: this.phoneNumberTemplate,
				minWidth: "130px"
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate('Gender', {}, 'opd'),
			// 	valueFieldPath: ['gender'],
			// 	fieldId: 'gender'
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Department", {}, "opd"),
				valueFieldPath: ["deptName"],
				fieldId: "department",
				sortable: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Date Of Birth", {}, "opd"),
				valueFieldPath: ["dob"],
				sortable: true,
				fieldId: "dob",
				minWidth: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Age", {}, "opd"),
				valueFieldPath: null,
				sortable: true,
				fieldId: "age"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Sex", {}, "opd"),
				valueFieldPath: ["gender"],
				sortable: true,
				fieldId: "gender"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Apt. Date & Time", {}, "opd"),
				valueFieldPath: ["appointmentDate"],
				fieldId: "appointmentDateTime",
				sortable: true,
				minWidth: "135px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Visit Date & Time", {}, "opd"),
				valueFieldPath: ["visitStartDateTime"],
				fieldId: "visitDateTime",
				sortable: true,
				minWidth: "135px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Appointment ID", {}, "opd"),
				valueFieldPath: ["appointmentId"],
				sortable: true,
				fieldId: "appointmentId",
				width: "135px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Appointment Note", {}, "opd"),
				valueFieldPath: null,
				fieldId: "appointmentNote",
				sortable: true,
				minWidth: "140px"
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Lab & X-Ray", {}, "opd"),
			// 	valueFieldPath: null,
			// 	fieldId: "lab",
			// 	show: true,
			// 	disabled: true,
			// 	width: "180px"
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Medical Package", {}, "opd"),
				valueFieldPath: null,
				fieldId: "medicalPackage",
				sortable: true,
				minWidth: "135px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ESI Score", {}, "opd"),
				valueFieldPath: ["esiScore"],
				fieldId: "esiScore",
				sortable: true,
				type: "number",
				minWidth: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Allergy Status", {}, "opd"),
				valueFieldPath: null,
				fieldId: "allergyStatus",
				minWidth: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Pregnant Status", {}, "opd"),
				valueFieldPath: null,
				fieldId: "pregnantStatus",
				minWidth: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Chronic Disease", {}, "opd"),
				valueFieldPath: null,
				fieldId: "chronicDisease",
				minWidth: "120px"
			},
			// NOTE: Enable for Patient journey
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Patient Journey", {}, "opd"),
			// 	// valueFieldPath: ["firstPatientJourney"],
			// 	valueFieldPath: null,
			// 	fieldId: "patientJourney",
			// 	show: true,
			// 	disabled: true,
			// 	width: "175px"
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Doctor", {}, "opd"),
				valueFieldPath: null,
				fieldId: "doctor",
				sortable: true,
				show: true,
				disabled: true,
				width: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Payment Type", {}, "opd"),
				valueFieldPath: null,
				fieldId: "paymentType",
				minWidth: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Outstanding Payment", {}, "opd"),
				valueFieldPath: null,
				fieldId: "outstandingPayment",
				sortable: true,
				type: "number",
				minWidth: "160px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "opd"),
				valueFieldPath: null,
				fieldId: "visitStatus",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("priority", {}, "opd"),
				valueFieldPath: null,
				fieldId: "severity"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Action", {}, "opd"),
				valueFieldPath: null,
				fieldId: "action",
				pinned: "right",
				disabled: true,
				fixed: true,
				show: true,
				minWidth: "150px",
				width: "240px"
			}
		];
	}

	setFunctionRowClassFormatted() {
		this.functionRowClassFormatter = {
			onLatestCheckedInRow: (data: OpdAppointmentViewModel, index) => {
				return this.showLatestCheckedin && index === this.appointmentData.length - 1;
			},
			onNextQueueInRow: (data: OpdAppointmentViewModel, index) => {
				return this.showNextQueue && data.visitNumber == this.showNextQueueVisitId;
			}
		};
	}

	onDoctorSelected(response: IVisitStatus, data: OpdAppointmentViewModel) {
		data.visitStatus = response?.visitStatus?.label;
		data.doctorStatusIcon = getDoctorChangeStatus(response.visitStatus?.label);
		data.doctor = Person.mapFromMinifiedPatientDetails(response?.doctor as IPersonMinified);
		if (this.forwardToDocPopover) {
			this.forwardToDocPopover.closed.emit();
		}
		this.utilityService.showSnackBarCloseLabel("Doctor Appointed");
		this.initializeDefaultQueueInfoCounts(this.pageConfig);
	}

	private setStaffType() {
		this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.currentUserIdUlid = response?.isSuperAdmin ? response?.idUlid : response?.staffIdUlid;
				this.currentStaffId = response.staffIdUlid;
				this.isSuperAdmin = response?.isSuperAdmin;
			}
		});
	}

	private setRouteData() {
		this.opdListType = this.activatedRoute.snapshot.data["listingType"];
		this.listingTile = this.activatedRoute.snapshot.data["listingTileEnum"];
		this.userPreferenceEnumType = this.setUserPreferenceEnum() as UserPreferenceEnum;
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
					this.initiateComponent();
				}
			});
	}

	private initiateComponent() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

	private checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.nurseOpd].PATIENT_LIST
		);
	}
	updateConsultation(consultantId: number) {
		if (consultantId == null) {
			return;
		}
		this.isUpdatingConsult = true;
		this.patientManagementWrapperService
			.updateConsultStatus({
				id: consultantId,
				consultation_status: this.consultationStatus.find(item => item.value === consultStatusEnum.ON_SERVICE)?.id
			})
			.pipe(
				finalize(() => {
					this.isUpdatingConsult = false;
				})
			)
			.subscribe({
				next: response => {},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}

	private checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTile);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.triggerObs = !this.triggerObs;
		}
	}
	private getEnumData(): void {
		const consultationStatusList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULTATION_STATUS };
		this.sharedWrapperService.getEnumType(consultationStatusList).subscribe(response => {
			this.consultationStatus = response;
		});
	}
	getStatus(row: any) {
		const severityValue =
			row.visitType === AppointmentTypeEnum.CONSULT ? row?.opdPatientVisit?.severity?.label : row.severityValue;

		if (severityValue === SeverityEnum.NORMAL) {
			return "success";
		} else if (severityValue === SeverityEnum.URGENCY) {
			return "danger";
		} else if (severityValue === SeverityEnum.EMERGENCY) {
			return "error";
		} else {
			return "success";
		}
	}

	public pageFilterReset(filterCheck: any) {
		if (filterCheck) {
			this.pageConfig.q.filters = {
				fromVisitDatetime: getLocalUTCStartDateTime(),
				toVisitDatetime: getLocalUTCEndDateTime()
			};
			this.pageConfig.q.orSearches = {};
			this.visitDateControl.setValue(getCurrentDateTime());
			this.pageConfig.page = 1;
			this.triggerObs = !this.triggerObs;
			this.onVisitDateReset();
			this.setPatientListFilter();
		}
	}

	initializeDefaultQueueInfoCounts(pageConfig?: any): void {
		this.opdWrapperService.getOPDVisitStatusCount(this.organizationId, pageConfig).subscribe(
			response => {
				const data = response || {};
				this.processQueueData(data);
			},
			error => {
				this.queueInfoCounts = [
					{ label: QueueLabelEnum.WAIT_FOR_NURSE, count: 0 },
					{ label: QueueLabelEnum.WAIT_FOR_DOCTOR, count: 0 },
					{ label: QueueLabelEnum.MISSED, count: 0 },
					{ label: QueueLabelEnum.NOT_YET_CHECKED_IN, count: 0 }
				];
			}
		);
	}

	processQueueData(data: any): void {
		if (!data) return;
		const counts = {
			[QueueLabelEnum.WAIT_FOR_NURSE]: data.waitForNurseCount || 0,
			[QueueLabelEnum.WAIT_FOR_DOCTOR]: data.waitForDoctorCount || 0,
			[QueueLabelEnum.MISSED]: data.missed || 0,
			[QueueLabelEnum.NOT_YET_CHECKED_IN]: data.notCheckedInCount || 0
		};

		this.queueInfoCounts = Object.entries(counts).map(([label, count]) => ({
			label,
			count
		}));
		this.sharedPatientResponseService.setQueueInfoCounts(this.queueInfoCounts);
	}
}
