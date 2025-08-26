import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatDateTime, formatLocalDate, formatLocalDateTime } from "@shared/functions/date.functions";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { ORRequestFilter } from "@shared/models/interfaces/filters/IOperationRequest";
import { IPatientJourneyV2 } from "@shared/models/interfaces/http/IAppointment";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-patient-list-requests",
	templateUrl: "./patient-list-requests.component.html",
	styleUrls: ["./patient-list-requests.component.scss"]
})
export class PatientListRequestsComponent extends BaseComponent implements OnInit, AfterViewInit {
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.OR_PATIENT_REQUEST_LIST);
	public isLoading: boolean;
	public pageConfig: ORRequestFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		or_request_status: ["pending", "canceled"]
	};
	public isFilterEmpty: boolean = true;
	public totalItems: number = 0;
	public operationRequestList: ORReviewsViewModel[];
	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public showActiveItems = new FormControl<boolean>(false);
	public listingTileEnum = ListingTileEnum;
	public columns: ITableColumn<ORReviewsViewModel>[] = [];
	public visitDateControl = new FormControl<string>("");

	public patientJourneyHistory: AutoCompleteOption<any>[] = [];

	public patientJourneyByID: Array<IPatientJourneyV2> = [];
	public isPatientJourneyLoading: boolean = false;

	constructor(
		private breadcrumpV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private router: Router,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.setBreadcrumbV2();
		this.getEnumData();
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
			scheduled: "cyan",
			pending: "yellow",
			canceled: "error"
		})
	);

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

	public handleFilters(filterData: ORRequestFilter) {
		this.pageConfig = filterData;
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.loadORrequestList();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadORrequestList();
		}, TABLE_LOAD_DELAY);
	}

  public searchByPatientId(data: any) {
    this.pageConfig.search_in = "patient_id";
    this.pageConfig.search_text = data;
    this.loadORrequestList();
  }

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.OR_REQUEST_SCHEDULE_STATUS
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientJourneyHistory = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "operation"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				disabled: true,
				show: true,
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "operation"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				minWidth: "175px",
				show: true,

				width: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("request_date", {}, "operation"),
				valueFieldPath: ["requested_date"],
				fieldId: "created_at",
				sortable: true,
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("operative_date", {}, "operation"),
				valueFieldPath: ["preferred_date"],
				fieldId: "preferred_date",
				sortable: true,
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "operation"),
				valueFieldPath: ["visit_no"],
				fieldId: "visit_no",
				show: true,
				minWidth: "150px",
				formatter: (rowData: ORReviewsViewModel, colDef) => rowData.patient_type === "IPD" ? rowData.admission_number : rowData.visit_no,
			},
			{
				columnLabel: this.translocoService.selectTranslate("type", {}, "operation"),
				valueFieldPath: ["patient_type"],
				fieldId: "patient_type",
				sortable: true,
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("operation_name", {}, "operation"),
				valueFieldPath: ["operation"],
				fieldId: "operation",
				class: "align-middle",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("apt_status", {}, "operation"),
				valueFieldPath: ["or_apt_status"],
				fieldId: "or_apt_status",
				class: "align-middle",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("or_status", {}, "operation"),
				valueFieldPath: ["or_request_status"],
				fieldId: "or_request_status",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "operation"),
				valueFieldPath: ["priority_status", "name"],
				fieldId: "priority_status",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "operation"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "operation"),
				valueFieldPath: ["nurse_station_name"],
				fieldId: "nurse_station_name",
				hide: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("surgeon_name", {}, "operation"),
				valueFieldPath: ["surgeon_name"],
				fieldId: "surgeon_name",
				class: "align-middle",
				hide: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("anesthetists", {}, "operation"),
				valueFieldPath: ["anesthetists"],
				fieldId: "anesthetists",
				hide: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital_clinic", {}, "operation"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				hide: true,
				minWidth: "150px"
			},

			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "operation"),
				valueFieldPath: null,
				fieldId: "action",
				pinned: "right",
				disabled: true,
				fixed: true,
				show: true,
				minWidth: "150",
				width: "100px",
				class: "align-middle"
			}
		];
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

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadORrequestList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadORrequestList();
	}

	public loadORrequestList() {
		this.isLoading = true;

		this.orPatientListWrapperService
			.getAllORReviewsList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.operationRequestList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public onTableColumnChanges(data: any) {}

	public onVisitDateChange(value: any) {
		if (this.pageConfig.preferred_date) {
			this.pageConfig.preferred_date.date = formatLocalDate(value ?? "", "DD-MM-YYYY");
		} else {
			this.pageConfig.preferred_date = {
				type: "exact",
				date: formatLocalDate(this.visitDateControl.value ?? "", "DD-MM-YYYY")
			};
		}
		this.loadORrequestList();
	}

	public onVisitDateReset() {
		delete this.pageConfig.preferred_date;
		this.loadORrequestList();
	}

	public getAnesthetistsNames(rowData: ORReviewsViewModel): string {
		const anesthetistsData = rowData.anesthetists.map(anesthetists => anesthetists.anesthetist_name);
		return anesthetistsData.toString() ?? "";
	}

	public getAppTypes() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.OR_REQUEST_APT_TYPE
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientJourneyHistory = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	viewClicked(id: number, patientId: string, visitId: string) {
    let queryParams = { visitId: visitId };
    let queryString = new URLSearchParams(queryParams).toString();
		this.router.navigateByUrl(`/operation/operation/patient-list/request/${id}/view/${patientId}?${queryString}`);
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

	public formattedDate(data: any, format: string) {
		return formatDateTime(data, format);
	}
}
