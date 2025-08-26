import { catchError, Observable, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { StatusTypeEnum } from "@shared/enums/lab-x-ray.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { cleanObj, getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ApiResponse, FilterItem, LabGroup } from "@shared/models/interfaces/http/ILab";
import { LabViewModel } from "@shared/models/view/lab.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";

import { FilterResponse } from "../../../appointment/shared/filter-checkbox/filter-checkbox.component";
import { ScanPatientDialogComponent } from "../../../registration/patient-list/scan-patient-dialog/scan-patient-dialog.component";

enum severityStatus {
	Emergency = "Emergency",
	Normal = "Normal",
	Urgent = "Urgent"
}

interface StatusDetail {
	text: string;
	enumValue: any;
}

@Component({
	selector: "app-report",
	templateUrl: "./report.component.html",
	styleUrls: ["./report.component.scss"]
})
export class ReportComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild(GenericTableComponent) table: GenericTableComponent;
	protected readonly Object = Object;

	@ViewChild("cardActions") set cardActionsTemplate(content: TemplateRef<any>) {}

	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("severityTemplate") severityTemplate: TemplateRef<any>;
	@ViewChild("PaymentTypeTemplate") PaymentTypeTemplate: TemplateRef<any>;
	@ViewChild("Investigation") Investigation: TemplateRef<any>;
	@ViewChild("modalityTemplate") modalityTemplate: TemplateRef<any>;
	@ViewChild("examinationTemplate") examinationTemplate: TemplateRef<any>;
	@ViewChild("doctorTemplate") doctorTemplate: TemplateRef<any>;

	@ViewChild("datetimeTemplate") datetimeTemplate: TemplateRef<any>;
	tableRows: any;
	searchField: string | number | boolean | null;
	tabName: any = "REPORTED";
	patient_uuids: any[] = [];
	visit_uuids: any[] = [];
	examination_notes: string[] = [];

	constructor(
		private authenticationService: AuthenticationService,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private cdRef: ChangeDetectorRef
	) {
		super();
	}

	isLoading = true;
	hasWriteAccess = false;
	isFilterEmpty: boolean = true;
	statusEnum = StatusEnum;
	data: LabViewModel[];

	columns: any = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.LAB_PAITENT_LIST);

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	filterConfigSearch: Array<IFilterConfig> = [];
	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;

	filterDepartmentItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterPayerTypeItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterInvestigationClassItems: Array<AutoCompleteOption<any>> = [];
	filterVisitOptions: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: "OPD", data: null, id: "OPD" },
		{ value: "IPD", data: null, id: "IPD" }
	];
	filterSeverityTypeItems: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: "Normal", data: null, id: "NORMAL" },
		{ value: "Urgent", data: null, id: "URGENT" },
		{ value: "Emergency", data: null, id: "EMERGENCY" }
	];

	currentOpenFilter: string = "";

	private severityStatusConfig: Record<severityStatus, StatusDetail> = {
		[severityStatus.Emergency]: { text: severityStatus.Emergency, enumValue: this.statusEnum.error },
		[severityStatus.Normal]: { text: severityStatus.Normal, enumValue: this.statusEnum.active },
		[severityStatus.Urgent]: { text: severityStatus.Urgent, enumValue: this.statusEnum.yellow }
	};

	// transformedData: any[];

	openScanPatientDialog() {
		this.dialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
				// data: { order_id}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: patient_id => {
					if (!patient_id) return;
					this.loadList({ search_text: patient_id, search_in: "patient_id,barcode_specimen" });
				}
			});
	}

	getSeverityStatusText(status: severityStatus): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: severityStatus): any {
		return this.severityStatusConfig[status]?.enumValue || this.statusEnum.nothing;
	}

	ngOnInit(): void {
		this.getFilterDepartment();
		this.getFilterPayerType();
		this.getFilterLabClass();
		this.setDefaultPage(this.pageConfig);
		this.setTableConfig();
		this.checkPermissions();
		// this.setFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		this.cdRef.detectChanges();
		setTimeout(() => {
			this.loadList();
			this.setFilterConfigSearch();
			this.cdRef.detectChanges();
		}, TABLE_LOAD_DELAY);
	}

	loadList(data: Record<string, any> = {}, searchText: string | null = null): void {
		this.isLoading = true;
		const filters = this.buildFilters(data, searchText);

		this.labService
			.getAllPatientInvestigations(filters)
			.pipe(
				catchError(error => {
					this.handleError(error);
					return of([]);
				})
			)
			.subscribe({
				next: (response: any) => this.processResponse(response)
			});
	}

	transformGroupLabForDisplay(groupLab: Record<string, LabGroup[]>): any[] {
		return Object.entries(groupLab).map(([key, value]) => ({
			modality: key,
			examination: value.map(detail => detail.title).join(", ")
		}));
	}

	private buildFilters(data: Record<string, any>, searchText: any): any {
		return cleanObj({
			status: StatusTypeEnum.REPORTED,
			page_size: this.pageConfig.q.pageSize,
			page: this.pageConfig.page,
			field: "id",
			direction: "ASC",
			...this.pageConfig.q.filters,
			search_text: searchText,
			search_in: this.searchField,
			...data
		});
	}

	private processResponse(response: any): void {
		const items = response.data?.items ?? [];
		this.data = items;

		if (items.length > 0) {
			items.forEach((item: { patient_uuid: string; visit_uuid: string; note: string }) => {
				this.patient_uuids.push(item.patient_uuid);
				this.visit_uuids.push(item.visit_uuid);
				this.examination_notes.push(item.note);
			});
		}
		this.totalItems = response.data?.meta?.totalItems || 0;
		this.isLoading = false;
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].LAB_LIST);
	}

	onFilterToggled(filterName: string) {
		this.currentOpenFilter = this.currentOpenFilter === filterName ? "" : filterName;
	}

	onFilterApply(data: FilterResponse) {
		const items = data.items.filter(item => item.checked).map(item => item.value);
		this.loadList({ [data.key]: items });
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.LAB_PAITENT_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadList();
		}
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: false,
					hasPlaceholder: true,
					showCheckbox: false,
					items: [
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
							value: "Patient Name"
						},
						{
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
							value: "Patient ID"
						}
						// ,{
						// 	id: "investigation_name",
						// 	displayValue$: this.translocoService.selectTranslate("Investigation Name", {}, "registration"),
						// 	value: "Investigation Name"
						// }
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
					label$: this.translocoService.selectTranslate("Created Date", {}, "registration"),
					items: [
						{
							id: "exactDate",
							value: "Exact Date",
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date")
							}
						},
						{
							id: "dateRange",
							value: "Date Range",
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			}
		];
	}

	// TODO::

	getFilterDepartment() {
		this.labService
			.getDepartments()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: ApiResponse) => {
					this.filterDepartmentItems = this.transformResponseToFilterItems(response, "getFilterDepartment");
					this.setFilterConfigSearch();
				},
				error: error => this.handleError(error, "Error fetching departments:")
			});
	}

	getFilterPayerType() {
		this.labService
			.getPayerType()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: ApiResponse) => {
					this.filterPayerTypeItems = this.transformResponseToFilterItems(response, "get payer");
					this.setFilterConfigSearch();
				},
				error: error => this.handleError(error, "Error fetching payer type:")
			});
	}

	getFilterLabClass() {
		this.labService
			.getLabClassType()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: ApiResponse) => {
					this.filterInvestigationClassItems = this.transformResponseToFilterItems(response, "get payer");
					this.setFilterConfigSearch();
				},
				error: error => this.handleError(error, "Error fetching lab class:")
			});
	}

	private transformResponseToFilterItems(response: ApiResponse, logMessage: string): FilterItem[] {
		if (response.status.code === 1000) {
			return response.data.map(item => ({
				id: item.value,
				value: item.display,
				data: item.value
			}));
		} else {
			return [];
		}
	}

	private handleError(error: any, contextMessage: string = "Failed to fetch content items"): void {
		console.error(contextMessage, error);
		this.isLoading = false;
	}

	handleFiltersSearch(filterData: IFilterData) {
		const filters: any = {};
		this.pageConfig.q.filters = {};

		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds;

		// filters Date
		if (filterData.groupDate1) {
			if (filterData.groupDate1.selectedDate) {
				const date = formatDateTime(filterData.groupDate1.selectedDate, DATE_PAYLOAD_FORMAT);
				filters.order_start_at = date;
				filters.order_end_at = date;
			} else if (filterData.groupDate1.selectedDateRange) {
				filters.order_start_at = filterData.groupDate1.selectedDateRange.begin as string;
				filters.order_end_at = filterData.groupDate1.selectedDateRange.end as string;
			}
		}

		// filters Visit Type
		if (filterData.multipleCheckbox1) {
			const visitTypes: any = filterData.multipleCheckbox1 || [];
			if (visitTypes.length > 0) {
				filters.visit_type = visitTypes;
			}
		}

		// filters Investigation Class
		if (filterData.multipleCheckbox2) {
			const InvestigationClass: any = filterData.multipleCheckbox2 || [];
			if (InvestigationClass.length > 0) {
				filters.lab_class_id = InvestigationClass;
			}
		}

		// filters Department
		if (filterData.autocompleteInput1) {
			filters.department_uuid = filterData.autocompleteInput1;
		}

		// filters Payer Type
		if (filterData.multipleCheckbox3) {
			const payerTypes: any = filterData.multipleCheckbox3 || [];
			if (payerTypes.length > 0) {
				filters.payer_type_id = payerTypes;
			}
		}
		filters.search = searchText;
		if (selectedItems) {
			filters.search_in = selectedItems.join(",");
		}
		this.loadList(filters, modifiedSearchText);
	}

	setFilterConfigSearch() {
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
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
							value: "Patient ID"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
							value: "Patient Name"
						},
						{
							id: "requester_name",
							displayValue$: this.translocoService.selectTranslate("Doctor Name", {}, "registration"),
							value: "Doctor Name"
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
					showSelectionCount: true,
					label$: this.translocoService.selectTranslate("Order Date", {}, "registration"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date", {}, "registration")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					options: this.filterDepartmentItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Department", {}, "registration"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "autocomplete",
				config: {
					items: this.filterVisitOptions,
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Visit Type", {}, "registration"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX2,
				type: "autocomplete",
				config: {
					items: this.filterInvestigationClassItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Investigation Class", {}, "registration"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX3,
				type: "autocomplete",
				config: {
					items: this.filterPayerTypeItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Payer Type", {}, "registration"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
			}
		];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Visit Type"),
				valueFieldPath: ["visit_type"],
				fieldId: "visit_type",
				width: "12%",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Patient ID"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "12%",
				visible: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: of("Patient Name"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				width: "12%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Doctor"),
				valueFieldPath: ["requester_name"],
				fieldId: "requester_name",
				width: "12%",
				visible: true,
				show: true,
				cellTemplate: this.doctorTemplate
			},
			{
				columnLabel: of("Department"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				width: "12%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Payer Type"),
				valueFieldPath: ["payer_type_name"],
				fieldId: "payer_type_name",
				width: "8%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Date Time"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				cellTemplate: this.datetimeTemplate,
				width: "12%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Investigation Class"),
				valueFieldPath: ["investigation_class"],
				fieldId: "modality",
				cellTemplate: this.modalityTemplate,
				width: "8%",
				class: "no-padding",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Investigation Name"),
				valueFieldPath: ["investigation_name"],
				fieldId: "investigation_name",
				cellTemplate: this.examinationTemplate,
				width: "12%",
				class: "no-padding",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				pinned: "right"
			}
		];
	}

	logData(_row: any) {}

	ViewPatientDetail(
		id: number | string,
		doctorName: string,
		patientId: string,
		visitNo: string,
		examination_noted: string,
		department: string
	) {
		this.router.navigate(["/lab/report-entry/detail", id], {
			relativeTo: this.route,
			state: {
				requester_name: doctorName,
				tab_name: this.tabName,
				patientId: patientId,
				visitId: visitNo,
				examinationNoted: examination_noted,
				department: department
			}
		});
	}

	// get value of conting
	getCountValue(item: unknown): string {
		if (typeof item === "object" && item !== null && "value" in item) {
			return (item as any).value;
		}
		return "";
	}

	pageChanged(data: PageEvent) {
		this.pageConfig.q.pageSize = data.pageSize;
		this.pageConfig.page = data.pageIndex + 1;
		this.loadList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		// this.sortField = data.active;
		// this.sortDiraction = data.direction.toUpperCase();
		this.loadList();
	}
}
