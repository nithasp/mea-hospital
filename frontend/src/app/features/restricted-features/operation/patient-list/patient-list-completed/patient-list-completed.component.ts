import { finalize, Observable, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatLocalDate, formatLocalDateTime } from "@shared/functions/date.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ORRequestFilter } from "@shared/models/interfaces/filters/IOperationRequest";
import { IPatientJourneyV2 } from "@shared/models/interfaces/http/IAppointment";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";

@Component({
	selector: "app-patient-list-completed",
	templateUrl: "./patient-list-completed.component.html",
	styleUrls: ["./patient-list-completed.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "operation" }]
})
export class PatientListCompletedComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild(GenericTableComponent) table: GenericTableComponent;
	@ViewChild("cardActions") set cardActionsTemplate(_content: TemplateRef<any>) {}
	@ViewChild("patientNameTemplate") patientNameTemplate: TemplateRef<any>;
	@ViewChild("qrStatusTemplate") qrStatusTemplate: TemplateRef<any>;
	@ViewChild("action") action: TemplateRef<any>;

	constructor(
		private breadcrumpV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private router: Router
	) {
		super();
	}

	isLoading = true;
	hasWriteAccess = false;
	isFilterEmpty: boolean = true;
	data: any = [];
	isDateFilterApplied = false;
	public resetBtnFilter = { value: false };
	public showActiveItems = new FormControl<boolean>(false);
	public visitDateControl = new FormControl<string>("");

	columns: any = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.OR_PATIENT_REQUEST_LIST);
	public patientJourneyHistory: AutoCompleteOption<any>[] = [];
	public patientJourneyByID: Array<IPatientJourneyV2> = [];
	public isPatientJourneyLoading: boolean = false;
	public surgeonDropDownData: Array<AutoCompleteOption<IMasterData | null>> = [];
	public orRoomDropDownData: Array<AutoCompleteOption<IMasterData | null>> = [];
	public operationRoomDropDownData: Array<AutoCompleteOption<IMasterData | null>> = [];

	filterScheduledOptions: Array<AutoCompleteOption<IMasterData | null>> = [
		{ value: "OPD", data: null, id: "OPD" },
		{ value: "IPD", data: null, id: "IPD" },
		{ value: "Appointment OPD", data: null, id: "Appointment OPD" },
		{ value: "Appointment IPD", data: null, id: "Appointment IPD" }
	];

	public pageConfig: ORRequestFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		or_request_status: ["completed", "cancelled"]
	};
	public showIsActive = new FormControl<boolean>(false);

	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;

	ngOnInit(): void {
		this.setBreadcrumbV2();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfigSearch();
			this.setTableConfig();
			this.loadList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public statusForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "cyan",
			Urgent: "yellow",
			Emergency: "error"
		})
	);

	public iconForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "priority-normal",
			Urgent: "priority-emergency",
			Emergency: "priority-emergency"
		})
	);
	public orStatusColor: Map<string, string> = new Map(
		Object.entries({
			completed: "priority-normal",
			cancelled: "error"
		})
	);
	public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadList();
	}

	pageChanged(data: PageEvent) {
    this.setFilterPageV2(this.pageConfig, data);
		this.loadList();
	}

	sortChanged(data: Sort) {
    this.setSortFieldsV2(this.pageConfig, data);
		this.loadList();
	}

  public searchByPatientId(data: any) {
    this.pageConfig.search_in = "patient_id";
    this.pageConfig.search_text = data;
    this.loadList();
  }

	public onTableColumnChanges(data: any) {}

	loadList(data: any | null = null, searchText: string | null = null) {
		this.isLoading = true;
		this.orPatientListWrapperService
			.getAllORReviewsList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.data = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getPatientJourney(id: number) {
		this.isPatientJourneyLoading = true;
		this.orPatientListWrapperService.getPatientJourney(id).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				this.patientJourneyByID = res;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
			complete: () => (this.isPatientJourneyLoading = false)
		});
	}

	getPatientJourneyTime(status: string | any) {
		let journeyData = this.patientJourneyByID.find(item => item.name === status);
		if (journeyData?.updated_at) {
			return formatLocalDateTime(journeyData?.updated_at ?? "", "DD-MM-YYYY, hh:mm a");
		} else {
			return "";
		}
	}

	getPatientJourneyStatus(status: string | any) {
		let journeyData = this.patientJourneyByID.find(item => item.name === status);
		return !!journeyData;
	}

	public handleFilters(filterData: ORRequestFilter) {
		this.pageConfig = filterData;
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.loadList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageFilterReset(filterData: any) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			or_request_status: ["completed"]
		};
		this.pageConfig = defaultKeys;
	}

	private setFilterConfigSearch() {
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
							displayValue$: this.translocoService.selectTranslate("patientID", {}, "operation"),
							value: "patientID"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patientName", {}, "operation"),
							value: "patientName"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},

			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "autocomplete",
				config: {
					items: this.filterScheduledOptions,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("type", {}, "operation"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT1,
				type: "autocomplete",
				config: {
					options: this.operationRoomDropDownData,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("operationRoom", {}, "operation"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT2,
				type: "autocomplete",
				config: {
					// options: this.filterStationItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("surgeon", {}, "operation"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT3,
				type: "autocomplete",
				config: {
					options: this.orRoomDropDownData,
					placeholder$: this.translocoService.selectTranslate("", {}, "operation"),
					headerText$: this.translocoService.selectTranslate("orRoom", {}, "operation"),
					multiple: false,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			}
		];
	}

	private setTableConfig() {
		this.columns = [
			// {
			// 	columnLabel: of("HN"),
			// 	valueFieldPath: ["hospital_name"],
			// 	fieldId: "hn_no",
			// 	width: "150px",
			// 	sortable: true,
			// 	visible: true,
			// 	show: true,
			// 	fixed: true
			// },
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "operation"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "200px",
				visible: true,
				show: true,
				fixed: true
			},
			{
				columnLabel: of("Patient Name"),
				valueFieldPath: null,
				fieldId: "patient_name",
				cellTemplate: this.patientNameTemplate,
				width: "200px",
				visible: true,
				show: true,
				fixed: true
			},
			{
				columnLabel: of("OR Status"),
				valueFieldPath: null,
				fieldId: "or_request_status",
				cellTemplate: this.qrStatusTemplate,
				width: "120px",
				visible: true,
				show: true,
				fixed: true,
        sortable: true,
			},
			{
				columnLabel: of("Type"),
				valueFieldPath: ["patient_type"],
				fieldId: "patient_type",
				width: "120px",
				visible: true,
				show: true,
				fixed: true
			},
			{
				columnLabel: of("Schedule Date"),
				valueFieldPath: ["preferred_date"],
				fieldId: "preferred_date",
				width: "150px",
				visible: true,
				show: true,
				disabled: true,
				fixed: true,
        sortable: true,
			},
			{
				columnLabel: of("VN/AN"),
				valueFieldPath: ["visit_no"],
				fieldId: "visit_no",
				width: "120px",
				visible: true,
				show: true,
				disabled: true,
				fixed: true,
				formatter: (rowData: ORReviewsViewModel) => rowData.patient_type === "IPD" ? rowData.admission_number : rowData.visit_no,
			},
			// {
			// 	columnLabel: of("Ward name"),
			// 	valueFieldPath: ["ward_name"],
			// 	fieldId: "ward_name",
			// 	width: "120px",
			// 	visible: true,
			// 	show: true,
			// 	fixed: true
			// },
			// {
			// 	columnLabel: of("Bed"),
			// 	valueFieldPath: ["bed"],
			// 	fieldId: "bed",
			// 	width: "80px",
			// 	visible: true,
			// 	show: true,
			// 	fixed: true
			// },
			{
				columnLabel: of("Surgeon Name"),
				valueFieldPath: ["surgeon_name"],
				fieldId: "surgeon_name",
				width: "150px",
				show: true,
				fixed: true
			},
			{
				columnLabel: of("Surgery Name"),
				valueFieldPath: ["operation"],
				fieldId: "operation_name",
				width: "150px",
				show: true,
				fixed: true
			},
			{
				columnLabel: of("OR Name"),
				valueFieldPath: null,
				fieldId: "or_room",
				width: "150px",
				show: true,
				fixed: true
			},
			// {
			// 	columnLabel: of("Order Number"),
			// 	valueFieldPath: ["order_number"],
			// 	fieldId: "order_number",
			// 	width: "150px",
			// 	show: true,
			// 	fixed: true
			// },
			{
				columnLabel: of("Payment Type"),
				valueFieldPath: ["payment_type"],
				fieldId: "payment_type",
				width: "150px",
				show: true,
				fixed: true
			},
			{
				columnLabel: of("Severity"),
				valueFieldPath: ["priority_status"],
				fieldId: "priority_status",
				width: "150px",
				show: true,
				fixed: true
			},
			// {
			// 	columnLabel: of("Surgery Type"),
			// 	valueFieldPath: ["surgery_category", "type"],
			// 	fieldId: "surgery_type",
			// 	width: "150px",
			// 	show: true,
			// 	fixed: true
			// },
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.action,
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		];
	}

	public onVisitDateReset() {
		delete this.pageConfig.preferred_date;
		this.loadList();
	}

	viewClicked(id: number, patientId: string, visitId: string) {
    let queryParams = { visitId: visitId };
    let queryString = new URLSearchParams(queryParams).toString();
		this.router.navigateByUrl(`/operation/operation/patient-list/request/${id}/view/${patientId}?${queryString}`);
	}

	public onVisitDateChange(value: any) {
		if (this.pageConfig.preferred_date) {
			this.pageConfig.preferred_date.date = formatLocalDate(value ?? "", "DD-MM-YYYY");
		} else {
			this.pageConfig.preferred_date = {
				type: "exact",
				date: formatLocalDate(this.visitDateControl.value ?? "", "DD-MM-YYYY")
			};
		}
		this.loadList();
	}

	public getAnesthetistsNames(rowData: ORReviewsViewModel): string {
		const anesthetistsData = rowData.anesthetists.map(anesthetists => anesthetists.anesthetist_name);
		return anesthetistsData.toString() ?? "";
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("operation", {}, "breadcrumb"),
					url: "operation/operation/patient-list/"
				},
				{
					label: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
					url: "operation/operation/patient-list/"
				},
				{
					label: this.translocoService.selectTranslate("request", {}, "breadcrumb"),
					url: "operation/operation/patient-list/request"
				}
			]
		});
	}

	public getRoomsNames(rowData: ORReviewsViewModel): string {
		const roomData = rowData.room_ids.map(room => room.room_info.room_name);
		return roomData.toString() ?? "";
	}
}
