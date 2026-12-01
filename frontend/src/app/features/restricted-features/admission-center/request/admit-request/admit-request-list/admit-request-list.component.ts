import { filter, finalize, forkJoin, map, Observable, of, switchMap } from "rxjs";
import { ScanPatientDialogComponent } from "src/app/features/restricted-features/registration/patient-list/scan-patient-dialog/scan-patient-dialog.component";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	MODAL_WIDTH,
	MODAL_WIDTH_SM,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import {
	AdmitRequestSeverityEnum,
	AdmitRequestStatusEnum,
	AdmitRequestTypeEnum
} from "@shared/enums/admit-request.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import {
	formatLocalDateTime,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { IAdmitRequestFilters } from "@shared/models/interfaces/filters/IAdmitRequestFilters";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { AdmitRequestViewModel } from "@shared/models/view/admit-request.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { AddUpdateAdmitRequestDialogComponent } from "../add-update-admit-request-dialog/add-update-admit-request-dialog.component";
import _ from "lodash";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";

@Component({
	selector: "app-admit-request-list",
	templateUrl: "./admit-request-list.component.html",
	styleUrls: ["./admit-request-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "admissionCenter" }]
})
export class AdmitRequestListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("pendingActionTemplate") pendingActionTemplate!: TemplateRef<any>;
	@ViewChild("completeActionTemplate") completeActionTemplate!: TemplateRef<any>;
	@ViewChild("profilePicTemplate") profilePicTemplate!: TemplateRef<any>;
	@ViewChild("admitTypeTemplate") admitTypeTemplate!: TemplateRef<any>;
	@ViewChild("severityTemplate") severityTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("patientNameTemplate") patientNameTemplate!: TemplateRef<any>;
	@ViewChild("ward") ward!: TemplateRef<any>;
	@ViewChild("pendingStatus") pendingStatus!: TemplateRef<any>;

	@ViewChild("nurseStation") nurseStation: SelectComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.ADMISSION_CENTER_PENDING_ADMIT_REQUEST);
	public listingTileEnum = ListingTileEnum;
	public statusEnum = StatusEnum;
	public admitRequestStatusEnum = AdmitRequestStatusEnum;
	public admitRequestTypeEnum = AdmitRequestTypeEnum;
	public admitRequestSeverityEnum = AdmitRequestSeverityEnum;
	public cancelReasonControl = new FormControl("", Validators.required);
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "pending",
			icon: "order-pending",
			path: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request/pending`
		},
		{
			tabName: "complete",
			icon: "verify-check",
			path: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request/complete`
		}
	];
	public selectedTab: string = "pending";

	public admitRequestListData: AdmitRequestViewModel[] = [];
	public columns: ITableColumn<AdmitRequestViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isEnumLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IAdmitRequestFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public statusForAdmitStatus: Map<string, Status> = new Map(
		Object.entries({
			Pending: "yellow",
			Cancelled: "error",
			BookedBed: "primary",
			Completed: "success"
		})
	);
	public admissionStatusOptions: Array<AutoCompleteOption<any>> = [];
	public admissionTypeOptions: Array<AutoCompleteOption<any>> = [];
	public severityOptions: Array<AutoCompleteOption<any>> = [];
	public wardSelectedPageConfig: IWardFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_text: "ward_name,id"
	};
	public facilityResourceType: number;
	public stationType: number;
	public isEnumDataLoading: boolean;

	protected filterNurseStationControl: FormControl<string | null> = new FormControl<string | null>(null);
	protected filterWardStationControl: FormControl<string | null> = new FormControl<string | null>(null);

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private authenticationService: AuthenticationService,
		private _dialog: MatDialog,
		private _masterDataService: MasterDataService,
		private _companyWrapperService: CompanyWrapperService,
		private admitRequestWrapperService: AdmitRequestWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private matDialog: MatDialog,
		private wardSetupService: WardSetupWrapperService,
		private _opdWrapperService: OpdWrapperService
	) {
		super();
    this.selectedTab = router.url.split("/").pop() ?? "pending";
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.getFacilityStationTypeEnum();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.getEnumData();
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	getEnumData() {
		this.isEnumLoading = true;
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ADMISSION_STATUS }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ADMISSION_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.SEVERITY })
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: ([admissionStatus, admissionType, severity]) => {
					this.admissionStatusOptions = admissionStatus;
					this.admissionTypeOptions = admissionType;
					this.severityOptions = severity;

					const selectedTabStatusId = this.admissionStatusOptions?.filter(_x => {
						if (this.selectedTab === "pending") {
							return (
								_x.value === this.admitRequestStatusEnum.PENDING || _x.value === this.admitRequestStatusEnum.BOOKED_BED
							);
						} else {
							return (
								_x.value !== this.admitRequestStatusEnum.PENDING && _x.value !== this.admitRequestStatusEnum.BOOKED_BED
							);
						}
					});
					this.pageConfig.admit_status = selectedTabStatusId.map(_x => _x.id);
					this.setFilterConfig();
					this.loadAdmitRequestList();
				}
			});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.ADMISSION_CENTER_PENDING_ADMIT_REQUEST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadAdmitRequestList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.admissionCenter].ADMIT_REQUEST as string
		);
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadAdmitRequestList();
	}

	public pageFilterReset(filterData: any) {
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			admit_status: this.pageConfig.admit_status
		};

		this.filterNurseStationControl.setValue(null);
		this.filterWardStationControl.setValue(null);
	}

	public loadAdmitRequestList() {
		this.isLoading = true;

		this.admitRequestWrapperService
			.getAdmitRequestList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.admitRequestListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadAdmitRequestList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadAdmitRequestList();
	}

	public routeToDetailPage(admitData: AdmitRequestViewModel) {
		this.router.navigateByUrl(
			`admission-center/request/admit-request/view-bed/${admitData.patient_uuid}/${admitData.id}`
		);
	}

	public verifyPatient(admitData: AdmitRequestViewModel) {
		this.router.navigateByUrl(
			`admission-center/request/admit-request/verify-patient/${admitData.patient_uuid}/${admitData.id}`
		);
	}

	public editBookBedClicked(admitData: AdmitRequestViewModel) {
		this.router.navigateByUrl(
			`admission-center/request/admit-request/book-bed/${admitData.patient_uuid}/${admitData.id}`
		);
	}

	protected openAddUpdateAdmitRequestDialog(viewModelData?: any): void {
		of(true)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(() => this._getAddUpdateDialogInitialData()),
				switchMap(res =>
					this._dialog
						.open(AddUpdateAdmitRequestDialogComponent, {
							autoFocus: false,
							width: MODAL_WIDTH,
							panelClass: "add-update-admit-request-dialog",
							data: {
								...res,
								viewModelData
							}
						})
						.afterClosed()
				),
				filter(Boolean)
			)
			.subscribe(() => {
				this.loadAdmitRequestList();
			});
	}

	private setFilterConfig() {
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
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "admissionCenter"),
							value: "patient_id"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "admissionCenter"),
							value: "patient_name"
						},
						{
							id: "visit_id",
							displayValue$: this.translocoService.selectTranslate("vn", {}, "admissionCenter"),
							value: "visit_id"
						},
						{
							id: "citizen_id",
							displayValue$: this.translocoService.selectTranslate("citizen_id", {}, "admissionCenter"),
							value: "citizen_id"
						},
						{
							id: "employee_id",
							displayValue$: this.translocoService.selectTranslate("employee_id", {}, "admissionCenter"),
							value: "employee_id"
						},
						{
							id: "created_by_name",
							displayValue$: this.translocoService.selectTranslate("request_by", {}, "admissionCenter"),
							value: "created_by_name"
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
					label$: this.translocoService.selectTranslate("preferred_date", {}, "admissionCenter"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("exact_date", {}, "admissionCenter"),
							data: {
								label$: this.translocoService.selectTranslate("exact_date", {}, "admissionCenter"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("exact_date", {}, "admissionCenter")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("date_range", {}, "admissionCenter"),
							data: {
								label$: this.translocoService.selectTranslate("date_range", {}, "admissionCenter"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("start_date", {}, "admissionCenter"),
									endDate$: this.translocoService.selectTranslate("end_date", {}, "admissionCenter")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("admission_type", {}, "admissionCenter"),
					isAsyncData: false,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					showSelectionCount: true,
					items: this.admissionTypeOptions,
					searchable: false
				} as IMultipleCheckboxFilterconfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX2,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("severity", {}, "admissionCenter"),
					isAsyncData: false,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					showSelectionCount: true,
					items: this.severityOptions.filter(
						_x => _x.value == this.admitRequestSeverityEnum.NORMAL || _x.value == this.admitRequestSeverityEnum.URGENT
					),
					searchable: false
				} as IMultipleCheckboxFilterconfig
			}
		];

		if (this.selectedTab == "pending") {
			this.filterConfig.push({
				name: FilterEnum.MULTIPLE_CHECKBOX3,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("pending_tab_status", {}, "admissionCenter"),
					isAsyncData: false,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					showSelectionCount: true,
					contentTemplateRef: this.pendingStatus,
					items: this.admissionStatusOptions.filter(
						_x => _x.value == this.admitRequestStatusEnum.PENDING || _x.value == this.admitRequestStatusEnum.BOOKED_BED
					),
					searchable: false
				} as IMultipleCheckboxFilterconfig
			});
		} else {
			this.filterConfig.push({
				name: FilterEnum.MULTIPLE_CHECKBOX3,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("complete_tab_status", {}, "admissionCenter"),
					isAsyncData: false,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					showSelectionCount: true,
					contentTemplateRef: this.pendingStatus,
					items: this.admissionStatusOptions.filter(
						_x => _x.value == this.admitRequestStatusEnum.COMPLETED || _x.value == this.admitRequestStatusEnum.CANCELLED
					),
					searchable: false
				} as IMultipleCheckboxFilterconfig
			});
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "admissionCenter"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				minWidth: "120px",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "patient_name",
				cellTemplate: this.patientNameTemplate,
				width: "150px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("profile_pic", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "profile_pic",
				cellTemplate: this.profilePicTemplate,
				width: "120px",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("vn", {}, "admissionCenter"),
				valueFieldPath: ["visit_id"],
				fieldId: "vn",
				width: "100px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("an", {}, "admissionCenter"),
				valueFieldPath: ["admission_ref"],
				fieldId: "admission_ref",
				width: "100px",
				show: true,
				disabled: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("admission_type", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "admission_type",
				cellTemplate: this.admitTypeTemplate,
				width: "160px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("preferred_date", {}, "admissionCenter"),
				valueFieldPath: ["start_date"],
				fieldId: "preferred_date",
				width: "160px",
				show: true,
				disabled: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${rowData.start_date} ${rowData.start_time}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "admissionCenter"),
				valueFieldPath: ["department_name"],
				fieldId: "department",
				width: "160px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "admissionCenter"),
				valueFieldPath: ["station_name"],
				fieldId: "station",
				width: "160px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("employee_id", {}, "admissionCenter"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id",
				width: "160px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("citizen_id", {}, "admissionCenter"),
				valueFieldPath: ["citizen_id"],
				fieldId: "citizen_id",
				width: "160px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("request_by", {}, "admissionCenter"),
				valueFieldPath: ["created_by_name"],
				fieldId: "request_by",
				width: "160px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("primary_doctor", {}, "admissionCenter"),
				valueFieldPath: ["doctor_name"],
				fieldId: "primary_doctor",
				width: "140px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "severity",
				cellTemplate: this.severityTemplate,
				width: "130px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				width: "100px",
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("ward", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "ward",
				cellTemplate: this.ward,
				width: "100px",
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		];

		if (this.selectedTab == "pending") {
			this.columns.push({
				columnLabel: this.translocoService.selectTranslate("action", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "pendingAction",
				width: "300px",
				cellTemplate: this.pendingActionTemplate,
				pinned: "right",
				right: "0",
				fixed: true,
				show: true,
				disabled: true
			});
		} else {
			this.columns.splice(7, 0, {
				columnLabel: this.translocoService.selectTranslate("admit_date", {}, "admissionCenter"),
				valueFieldPath: ["start_date"],
				fieldId: "admit_date",
				width: "160px",
				show: true,
				disabled: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${formatLocalDateTime(rowData.preferred_date, "DD-MM-YYYY")} ${rowData.start_time}`;
				}
			});
			this.columns.push({
				columnLabel: this.translocoService.selectTranslate("action", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "completeAction",
				width: "100px",
				cellTemplate: this.completeActionTemplate,
				pinned: "right",
				right: "0",
				fixed: true,
				show: true,
				disabled: true
			});
		}
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		this.pageConfig.admit_type = filterData.multipleCheckbox1 as any;
		this.pageConfig.severity_status = filterData.multipleCheckbox2 as any;
		if (Array.isArray(filterData.multipleCheckbox3) && filterData.multipleCheckbox3.length) {
			this.pageConfig.admit_status = filterData.multipleCheckbox3 as any;
		} else {
			const selectedTabStatusId = this.admissionStatusOptions?.filter(_x => {
				if (this.selectedTab === "pending") {
					return (
						_x.value === this.admitRequestStatusEnum.PENDING || _x.value === this.admitRequestStatusEnum.BOOKED_BED
					);
				} else {
					return (
						_x.value !== this.admitRequestStatusEnum.PENDING && _x.value !== this.admitRequestStatusEnum.BOOKED_BED
					);
				}
			});
			this.pageConfig.admit_status = selectedTabStatusId.map(_x => _x.id);
		}
		if (filterData.groupDate1.selectedItemId === "exactDate" && filterData.groupDate1.selectedDate) {
			this.pageConfig.date = {
				type: "exact",
				date: formatLocalDateTime(filterData.groupDate1.selectedDate ?? "", "DD-MM-YYYY")
			};
		} else if (filterData.groupDate1?.selectedItemId == "dateRange" && filterData.groupDate1.selectedDateRange?.begin) {
			this.pageConfig.date = {
				type: "range",
				date_from: filterData.groupDate1?.selectedDateRange
					? formatLocalDateTime(filterData.groupDate1?.selectedDateRange?.begin ?? "", "DD-MM-YYYY")
					: "",
				date_to: filterData.groupDate1?.selectedDateRange?.end
					? formatLocalDateTime(filterData.groupDate1?.selectedDateRange?.end ?? "", "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.date;
		}
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("admission_center", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}`
				},
				{
					label: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}`
				},
				{
					label: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request`
				}
			]
		});
	}

	private _getAddUpdateDialogInitialData(): Observable<{
		facilityResourceType: number | undefined;
	}> {
		return forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._companyWrapperService.getFirstCompanyDetails().pipe(
				filter(response => !!response.idUlid),
				map(response => response.idUlid)
			)
		]).pipe(
			map(response => {
				return {
					facilityResourceType: response[0].items.find(value => value.label === FacilityResourceTypesEnum.NURSE_STATION)
						?.idInt,
					organizationId: response[1]
				};
			})
		);
	}

  public openCancelModal(admitData: AdmitRequestViewModel) {
		this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("cancel_admit_request", {}, "admissionCenter"),
          description: this.translocoService.selectTranslate("cancel_admit_confirmation_msg", {}, "admissionCenter"),
          icon: "help",
					reasonControl: this.cancelReasonControl,
					deleteActionCallback: () => this.onCancelAdmit(admitData.id),
					successMessage: this.translocoService.translate("cancel_admit_success_msg", {}, "admissionCenter"),
          requiredErrorMessage: "This slot needs to be canceled due to important reason",
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					this.loadAdmitRequestList();
				}
			});
	}

	onCancelAdmit(admitId: number) {
		const payload = {
			cancel_note: this.cancelReasonControl.value?.toString()
		};
		return this.admitRequestWrapperService.cancelPatientAppointment(admitId, payload);
	}

	public openPrintModal(datas: any) {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printPatientAppointmentReport,
				filters: {
					id: datas.id
				}
			}
		});
	}

	public printPatientAppointmentReport = (filters: { id: number; language: number }) => {
		return this.admitRequestWrapperService.getAdmitBarCode(filters);
	};

	generateSuffixMessage(admitData: AdmitRequestViewModel) {
		return admitData.cancel_note
			? `${admitData.cancel_note} cancelled by ${admitData.updated_by_name} at ${admitData.updated_at}`
			: "";
	}

	openScanPatientDialog() {
		this.matDialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
				// data: {}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: patient_id => {
					if (!patient_id) return;
					this.handlePageOnFiltersChangeV2(this.pageConfig);
					this.pageConfig.search_in = "patient_id";
					this.pageConfig.search_text = patient_id;
					this.loadAdmitRequestList();
				}
			});
	}

	public wardListApi = (pageConfig: IWardFilters | any) => {
		pageConfig.search_in = "ward_name,id";
		return this.wardSetupService.getAllWardForAutoComplete(pageConfig).pipe();
	};

	selectingWardCancel(data: Array<AutoCompleteOption<IWardSetupWard>>) {
		this.selectingWard(data);
		this.selectingPreferredWard(data);
	}

	public selectingWard(data: Array<AutoCompleteOption<IWardSetupWard>>) {
		const selectedIds = data.map(obj => obj.id);
		if (selectedIds.length > 0) {
			this.pageConfig.ward_ids = selectedIds;
		} else {
			delete this.pageConfig.ward_ids;
		}
	}

	public selectingPreferredWard(data: Array<AutoCompleteOption<IWardSetupWard>>) {
		const selectedIds = data.map(obj => obj.id);
		if (selectedIds.length > 0) {
			this.pageConfig.preferred_ward_ids = selectedIds;
		} else {
			delete this.pageConfig.preferred_ward_ids;
		}
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe(
				finalize(() => {
					this.isEnumDataLoading = false;
				})
			)
			.subscribe({
				next: ([facilityResp, nurseResp]) => {
					this.facilityResourceType = facilityResp.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = nurseResp.items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
					this.nurseStation?.loadDataFromServer();
				},
				error: err => {
					console.error("Failed to load facility or nurse station types", err);
				}
			});
	}

	public nurseStationListApi = (pageConfig: ICommonFilters | any, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public selectStationChange(data: AutoCompleteOption<any>) {
		if (data) {
			this.pageConfig.station_uuid = data.id as string;
		} else {
			delete this.pageConfig.station_uuid;
		}
		this.loadAdmitRequestList();
	}

	public getWardListByStatus(row: any) {
		const admitStatus = row.admit_status.name;

		if (admitStatus === AdmitRequestStatusEnum.PENDING) {
			return row.preferred_ward;
		}

		if ([AdmitRequestStatusEnum.BOOKED_BED, AdmitRequestStatusEnum.COMPLETED].includes(admitStatus)) {
			return row.booked_ward;
		}

		if (admitStatus === AdmitRequestStatusEnum.CANCELLED) {
			return _.uniqBy([...row.preferred_ward, ...row.booked_ward], "id");
		}

		return [];
	}
}
