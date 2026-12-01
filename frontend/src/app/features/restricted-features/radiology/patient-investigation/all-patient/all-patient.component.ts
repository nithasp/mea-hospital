import { catchError, Observable, of } from "rxjs";
import _ from "lodash";

import { SelectionModel } from "@angular/cdk/collections";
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
import { SeverityTypeEnum, StatusDetail, StatusTypeEnum } from "@shared/enums/lab-x-ray.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatDate } from "@shared/functions/date.functions";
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
import { ApiResponse, ExaminationDetail, FilterItem } from "@shared/models/interfaces/http/ILab";
import { OPDVisitAddQueuePayload } from "@shared/models/payload/opd-visit-queue-payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";

import { AppointmentListComponent } from "../../../registration/patient-list/appointment-list/appointment-list.component";
import { CheckedInListComponent } from "../../../registration/patient-list/checked-in-list/checked-in-list.component";
import { CompletedListComponent } from "../../../registration/patient-list/completed-list/completed-list.component";
import { RegisteredPatientListComponent } from "../../../registration/patient-list/registered-patient-list/registered-patient-list.component";
import { ScanPatientDialogComponent } from "../../../registration/patient-list/scan-patient-dialog/scan-patient-dialog.component";

export interface ModaliyGroup {
	detail_id: number;
	title: any;
}

@Component({
	selector: "app-all-patient",
	templateUrl: "./all-patient.component.html",
	styleUrls: ["./all-patient.component.scss"]
})
export class AllPatientComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild(GenericTableComponent) table: GenericTableComponent;

	@ViewChild("cardActions") set cardActionsTemplate(_content: TemplateRef<any>) {}

	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("severityTemplate") severityTemplate: TemplateRef<any>;
	@ViewChild("PaymentTypeTemplate") PaymentTypeTemplate: TemplateRef<any>;
	@ViewChild("modalityTemplate") modalityTemplate: TemplateRef<any>;
	@ViewChild("investigationTemplate") investigationTemplate: TemplateRef<any>;
	@ViewChild("queueTemplate") queueTemplate: TemplateRef<any>;
	@ViewChild("doctorTemplate") doctorTemplate: TemplateRef<any>;
	@ViewChild("datetimeTempate") datetimeTempate: TemplateRef<any>;

	cardActionTemplate: TemplateRef<any>;
	rowSelected: any[] = [];
	rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	rowItemSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	rowHalfSelection: SelectionModel<any> = new SelectionModel<any>(true, []);

	// @Output() rowSelectionChanged = new EventEmitter<any[]>();

	constructor(
		private authenticationService: AuthenticationService,
		public dialog: MatDialog,
		private radiologyService: RadiologyAllHttpService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private cdRef: ChangeDetectorRef,
		private utilityService: UtilityService
	) {
		super();
	}

	tabName: string = "PENDING";
	isLoading = true;
	hasWriteAccess = false;
	isFilterEmpty: boolean = true;
	data: any[];

	columns: any = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.RADIOLOGY_PAITENT_LIST);
	visit_details: { visitNo: string; name: string; id: string }[] = [];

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
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;

	filterDepartmentItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterModalityItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterPayerTypeItems: Array<AutoCompleteOption<IMasterData | null>> = [];
	filterVisitOptions: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: "OPD", data: null, id: "OPD" },
		{ value: "IPD", data: null, id: "IPD" }
	];
	filterSeverityTypeItems: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: "Normal", data: null, id: "Normal" },
		{ value: "Urgent", data: null, id: "Urgent" },
		{ value: "Emergency", data: null, id: "Emergency" }
	];

	// currentOpenFilter: string = "";
	selectedItemId: any;
	selectedRowId: string;
	tableRows: any;
	searchField: any;
	patient_uuids: any[] = [];
	visit_uuids: any[] = [];
	examination_notes: string[] = [];
	isShowCheckInBox: boolean = true;
	transformedData: any;

	componentRef:
		| RegisteredPatientListComponent
		| AppointmentListComponent
		| CheckedInListComponent
		| CompletedListComponent;

	rowSelectionChanged(data: any) {
		this.rowItemSelection.clear();

		this.rowItemSelection.select(...data);
	}

	getItemKey(row: any, key: any) {
		return JSON.stringify({ id: row.id, key });
	}

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: StatusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: StatusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: StatusEnum.yellow }
	};

	ngOnInit(): void {
		this.getFilterDepartment();
		this.getFilterPayerType();
		this.getFilterModality();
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

	loadList(data: Record<string, any> = {}, searchText: string | null = null): void {
		this.isLoading = true;
		const filters = this.buildFilters(data, searchText);

		this.radiologyService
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

	getFilterDepartment() {
		this.radiologyService.getDepartments().pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: ApiResponse) => {
				this.filterDepartmentItems = this.transformResponseToFilterItems(response, "getFilterDepartment");
				this.setFilterConfigSearch();
			},
			error:error => this.handleError(error, "Error fetching departments:")
  });
	}

	getFilterPayerType() {
		this.radiologyService.getPayerType().pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: ApiResponse) => {
				this.filterPayerTypeItems = this.transformResponseToFilterItems(response, "get payer");
				this.setFilterConfigSearch();
			},
			error:error => this.handleError(error, "Error fetching payer type:")
  });
	}

	getFilterModality() {
		this.radiologyService.getModality().pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: ApiResponse) => {
				this.filterModalityItems = this.transformResponseToFilterItems(response, "get payer");
				this.setFilterConfigSearch();
			},
			error:error => this.handleError(error, "Error fetching lab class:")
  });
	}

	private transformResponseToFilterItems(response: ApiResponse, logMessage: string): FilterItem[] {
		console.log(logMessage, response);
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

		// filtes Date
		if (filterData.groupDate1) {
			if (filterData.groupDate1.selectedDate) {
				const date = formatDate(filterData.groupDate1.selectedDate, DATE_PAYLOAD_FORMAT);
				filters.order_start_at = date;
				filters.order_end_at = date;
			} else if (filterData.groupDate1.selectedDateRange) {
				filters.order_start_at = filterData.groupDate1.selectedDateRange.begin as string;
				filters.order_end_at = filterData.groupDate1.selectedDateRange.end as string;
			}
		}

		// filtes Visit Type
		if (filterData.multipleCheckbox1) {
			const visitTypes: any = filterData.multipleCheckbox1 || [];
			if (visitTypes.length > 0) {
				filters.visit_type = visitTypes;
			}
		}

		// filtes Visit Type
		if (filterData.multipleCheckbox2) {
			const modalitys: any = filterData.multipleCheckbox2 || [];
			if (modalitys.length > 0) {
				filters.radiology_modality_id = modalitys;
			}
		}

		// filtes Department
		if (filterData.autocompleteInput1) {
			filters.department_uuid = filterData.autocompleteInput1;
		}

		// filtes Payer Type
		if (filterData.autocompleteInput2) {
			filters.payer_type_id = filterData.autocompleteInput2;
		}

		filters.search_text = searchText;
		if (selectedItems) filters.search_in = selectedItems.join(",");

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
					items: this.filterModalityItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Modality Type", {}, "registration"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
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
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					options: this.filterPayerTypeItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Payer Type", {}, "registration"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			}
		];
	}

	private processResponse(response: any): void {
		const items = response.data?.items ?? [];
		console.log("response", response);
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

	private buildFilters(data: Record<string, any>, searchText: any): any {
		return cleanObj({
			status: StatusTypeEnum.PENDING,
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

	transformGroupForDisplay(group: Record<string, ModaliyGroup[]>): any[] {
		return Object.entries(group).map(([key, value]) => ({
			modality: key,
			examination: value.map(detail => detail.title).join(", ")
		}));
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.radiology].RADIOLOGY_LIST
		);
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.RADIOLOGY_PAITENT_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadList();
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Visit"),
				valueFieldPath: ["visit_type"],
				fieldId: "visit_type",
				width: "8%",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("VN/AN no."),
				valueFieldPath: ["visit_no"],
				fieldId: "visit_no",
				width: "8%",
				visible: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: of("Patient ID"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "8%",
				visible: true,
				show: true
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
				columnLabel: of("Payer Type"),
				valueFieldPath: ["payer_type"],
				fieldId: "payer_type",
				width: "12%",
				visible: false,
				show: false,
				hide: true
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
				width: "8%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Order Date"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				cellTemplate: this.datetimeTempate,
				width: "8%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Queue"),
				valueFieldPath: ["queue"],
				fieldId: "queue",
				width: "10%",
				cellTemplate: this.queueTemplate,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Modality Type"),
				valueFieldPath: ["examination_details", "radiology_modality", "modality_id"],
				fieldId: "modality",
				cellTemplate: this.modalityTemplate,
				width: "auto",
				class: "no-padding",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Investigation Name"),
				valueFieldPath: ["investigation_name"],
				fieldId: "investigation_name",
				cellTemplate: this.investigationTemplate,
				width: "20%",
				class: "no-padding",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.action,
				pinned: "right",
				show: true,
				disabled: true
			}
		];
	}

	onCheckboxChange(_event: { row: Element; checked: boolean }) {}

	logData(_row: any) {}

	protected readonly Object = Object;

	ViewPatientDetail(
		id: number | string,
		doctorName: string,
		patientId: string,
		visitNo: string,
		examination_noted: string,
		department: string
	) {
		// console.log("ID:", id);
		this.router.navigate(["/radiology/patient-investigation/detail", id], {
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

	handleCheckIn() {
		if (this.rowItemSelection.hasValue()) {
			// const exim_id = this.rowItemSelection.selected.join(",");
			const itemIdsForCheckIn = [...this.rowItemSelection.selected];
			console.log("itemIdsForCheckIn", itemIdsForCheckIn);
			this.visit_details = [];
			itemIdsForCheckIn.forEach(id => {
				const item = this.data.find(item => item.id === id);
				this.visit_details.push({ visitNo: item.visit_no, name: item.patient_name, id: item.patient_id });
			});
			this.radiologyService.RadiologyAllCheckIn(itemIdsForCheckIn).pipe(this.pickFirstOrUntil()).subscribe({
				next:response => {
					// console.log("response", response);
					const message = "Checked In Successfully";
					this.rowItemSelection.clear();
					this.utilityService.showSnackBarCloseLabel(message);
					this.loadList();
				},
				error:error => {
					this.utilityService.displayErrorSnackbar(error);
				}
    	}	);
      /* TODO -- Need to do refactor by websocket */
			// if (this.visit_details && this.visit_details.length > 0) {
			// 	this.visit_details.forEach(visit => {
			// 		const payload = OPDVisitAddQueuePayload.mapFromDataModel(
			// 			{
			// 				vn: visit.visitNo,
			// 				name: visit.name,
			// 				id: visit.id
			// 			},
			// 			37,
			// 			2
			// 		);
			// 		this.queueWrapperService.addQueue(payload).pipe().subscribe();
			// 	});
			// }
		}
	}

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

	pageChanged(data: PageEvent) {
		this.pageConfig.q.pageSize = data.pageSize;
		this.pageConfig.page = data.pageIndex + 1;
		this.loadList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadList();
	}

	renderDoctorName(examinationDetail: ExaminationDetail[]): string {
		return (
			_.uniqBy(examinationDetail, "requester_name")
				.map(item => item.requester_name)
				.join(", ") || "N/A"
		);
	}
}

interface PatientResponse {
	patient_id: string;
	patient_name: string;
	examination_details: {
		requester_name: string;
		radiology_modality: { title: string };
		radiology_item: { title: string };
	}[];
	groupRadiology: Record<string, { detail_id: number; title: string }[]>;
}

interface TransformedData {
	patientId: string;
	patientName: string;
	modality: string[];
	investigation: string[];
}
