import { catchError, Observable, of } from "rxjs";
import _ from "lodash";

import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { SeverityTypeEnum, StatusTypeEnum, VisitTypeEnum } from "@shared/enums/lab-x-ray.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { cleanObj, getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ApiResponse, ExaminationDetail, FilterItem, LabGroup } from "@shared/models/interfaces/http/ILab";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";

import { FilterResponse } from "../../../appointment/shared/filter-checkbox/filter-checkbox.component";
import { AppointmentListComponent } from "../../../registration/patient-list/appointment-list/appointment-list.component";
import { CheckedInListComponent } from "../../../registration/patient-list/checked-in-list/checked-in-list.component";
import { CompletedListComponent } from "../../../registration/patient-list/completed-list/completed-list.component";
import { RegisteredPatientListComponent } from "../../../registration/patient-list/registered-patient-list/registered-patient-list.component";
import { ScanPatientDialogComponent } from "../../../registration/patient-list/scan-patient-dialog/scan-patient-dialog.component";
import { LabStatusEnum } from "../../lab.enum";

export interface StatusDetail {
	text: string;
	enumValue: any;
}

@Component({
	selector: "app-process",
	templateUrl: "./process.component.html",
	styleUrls: ["./process.component.scss"]
})
export class ProcessComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("cardActions") set cardActionsTemplate(_content: TemplateRef<any>) {}

	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("severityTemplate") severityTemplate: TemplateRef<any>;
	@ViewChild("PaymentTypeTemplate") PaymentTypeTemplate: TemplateRef<any>;
	@ViewChild("Investigation") Investigation: TemplateRef<any>;
	@ViewChild("modalityTemplate") modalityTemplate: TemplateRef<any>;
	@ViewChild("examinationTemplate") examinationTemplate: TemplateRef<any>;
	@ViewChild("queueTemplate") queueTemplate: TemplateRef<any>;
	@ViewChild("doctorTemplate") doctorTemplate: TemplateRef<any>;
	@ViewChild("datetimeTempate") datetimeTempate: TemplateRef<any>;

	@ViewChild(GenericTableComponent) table: GenericTableComponent;

	rowSelected: any[] = [];
	rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	rowItemSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	rowHalfSelection: SelectionModel<any> = new SelectionModel<any>(true, []);

	// @Output() rowSelectionChanged = new EventEmitter<any[]>();

	constructor(
		private authenticationService: AuthenticationService,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private cdRef: ChangeDetectorRef,
		private utilityService: UtilityService
	) {
		super();
	}

	tabName: string = LabStatusEnum.IN_PROGRESS;
	isLoading = true;
	hasWriteAccess = false;
	isFilterEmpty: boolean = true;
	data: any[];

	columns: any = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.LAB_PAITENT_LIST);

	pageConfig: any = {
		q: {
			filters: {}
		},
		page_size: DEFAULT_PAGE_SIZE,
		page: 1
	};

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;

	filterDepartmentItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterStationItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterPayerTypeItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterInvestigationClassItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterVisitOptions: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: VisitTypeEnum.OPD, data: null, id: VisitTypeEnum.OPD },
		{ value: VisitTypeEnum.IPD, data: null, id: VisitTypeEnum.IPD }
	];
	filterSeverityTypeItems: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: SeverityTypeEnum.Normal, data: null, id: SeverityTypeEnum.Normal.toLocaleUpperCase() },
		{ value: SeverityTypeEnum.Urgent, data: null, id: SeverityTypeEnum.Urgent.toLocaleUpperCase() },
		{ value: SeverityTypeEnum.Emergency, data: null, id: SeverityTypeEnum.Emergency.toLocaleUpperCase() }
	];

	currentOpenFilter: string = "";
	selectedItemId: any;
	selectedRowId: string;
	filterConfigSearch: Array<IFilterConfig> = [];

	tableRows: any;
	searchField: any;
	patient_uuids: any[] = [];
	visit_uuids: any[] = [];
	examination_notes: string[] = [];

	transformedData: any[];

	componentRef:
		| RegisteredPatientListComponent
		| AppointmentListComponent
		| CheckedInListComponent
		| CompletedListComponent;

	openScanPatientDialog() {
		this.dialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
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

	ngOnInit(): void {
		this.getFilterDepartment();
		this.getFilterPayerType();
		this.getFilterLabClass();
		this.setDefaultPage(this.pageConfig);
		this.setTableConfig();
		this.checkPermissions();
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

	public pageChanged(data: PageEvent) {
		this.pageConfig.page_size = data.pageSize;
		this.pageConfig.page = data.pageIndex + 1;
		this.loadList();
	}

	transformGroupLabForDisplay(groupLab: Record<string, LabGroup[]>): any[] {
		return Object.entries(groupLab).map(([key, value]) => ({
			modality: key,
			examination: value.map(detail => detail.title).join(", ")
		}));
	}

	private buildFilters(data: Record<string, any>, searchText: any): any {
		return cleanObj({
			status: StatusTypeEnum.IN_PROGRESS,
			page_size: this.pageConfig.page_size,
			page: this.pageConfig.page,
			field: "id",
			direction: "ASC",
			search_text: searchText,
			search_in: this.searchField,
			...this.pageConfig.q.filters,
			...data
		});
	}

	private handleError(error: any, contextMessage: string = "Failed to fetch content items"): void {
		console.error(contextMessage, error);
		this.isLoading = false;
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

		this.transformedData = response.data.items.flatMap((item: { groupLab: Record<string, LabGroup[]> }) =>
			item.groupLab ? this.transformGroupLabForDisplay(item.groupLab) : []
		);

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
				width: "12%",
				cellTemplate: this.datetimeTempate,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Queue"),
				valueFieldPath: ["queue"],
				fieldId: "queue",
				width: "8%",
				cellTemplate: this.queueTemplate,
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
				width: "120px",
				cellTemplate: this.action,
				pinned: "center",
				show: true,
				disabled: true
			}
		];
	}

	onCheckboxChange(_event: { row: Element; checked: boolean }) {}

	protected readonly Object = Object;

	ViewPatientDetail(
		id: number | string,
		doctorName: string,
		patientId: string,
		visitNo: string,
		examination_noted: string,
		department: string
	) {
		this.router.navigate(["/lab/patient-investigation/detail", id], {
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

	findAllLabItemIdsByExaminationId(examinationId: number): number[] {
		let labItemIds: number[] = [];
		for (const item of this.data) {
			const matchingDetails = item.examination_details.filter((detail: any) => detail.examination_id === examinationId);
			labItemIds = labItemIds.concat(matchingDetails.map((detail: any) => detail.id));
		}
		return labItemIds;
	}

	CheckInAllLIS(exam_id: any) {
		const listofLISChecked = this.findAllLabItemIdsByExaminationId(exam_id);
		//	console.log("listofLISChecked", listofLISChecked);
		this.labService
			.PostSendToLIS(listofLISChecked)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = "Sent to LIS Successfully";
					this.utilityService.showSnackBarCloseLabel(message);
					this.loadList();
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	renderDoctorName(examinationDetail: ExaminationDetail[]): string {
		return (
			_.uniqBy(examinationDetail, "requester_name")
				.map(item => item.requester_name)
				.join(", ") || "N/A"
		);
	}
}
