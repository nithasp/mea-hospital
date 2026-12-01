import { map, of } from "rxjs";
import _ from "lodash";

import { Location } from "@angular/common";
import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { SeverityTypeEnum, StatusDetail } from "@shared/enums/lab-x-ray.enum";
import { cleanObj, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { ApiResponse } from "@shared/models/interfaces/http/ILab";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { FilterOption, FilterResponse } from "../../../appointment/shared/filter-checkbox/filter-checkbox.component";
import { TableSortingColumnComponent } from "../../../appointment/shared/table-sorting-column/table-sorting-column.component";
import { PdfPopupComponent } from "../../../radiology/shared/pdf-popup/pdf-popup.component";
import { LabStatusEnum } from "../../lab.enum";

import { ManualUploadComponent } from "./manual-upload/manual-upload.component";
import { ReportResultComponent } from "./report-result/report-result.component";

interface Column {
	columnLabel: any;
	valueFieldPath: any;
	fieldId: string;
	width: string;
	sortable?: boolean;
	cellTemplate?: any;
	visible?: boolean;
	original?: Column;
}

interface TransformedColumn {
	name: string;
	visible: boolean;
	original: Column;
}

enum workflowStatus {
	PENDING = LabStatusEnum.PENDING,
	IN_PROGRESS = LabStatusEnum.IN_PROGRESS,
	LIS_INPROGRESS = LabStatusEnum.LIS_IN_PROGRESS,
	MANUAL_INPROGRESS = LabStatusEnum.MANUAL_IN_PROGRESS,
	LIS_REPORTED = LabStatusEnum.MANUAL_IN_PROGRESS,
	MANUAL_REPORTED = LabStatusEnum.MANUAL_REPORTED
}

@Component({
	selector: "app-view-patient-details",
	templateUrl: "./view-patient-details.component.html",
	styleUrls: ["./view-patient-details.component.scss"]
})
export class ViewPatientDetailsComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
	@ViewChild("datetimeTemplate") datetimeTemplate: TemplateRef<any>;
	@ViewChild("resultType") resultType: TemplateRef<any>;

	tabName: string;
	idExam: any;
	doctorName: string;
	visitId: any;
	patientId: any;
	currentPatientDetail: PatientViewModel;
	statusEnum = StatusEnum;

	data: any[] = [];
	columns: any = [];
	totalItems: number = 0;
	chipList: string | number | IChipSet[] | null;

	isLoading = false;
	department: string;

	constructor(
		private activatedRoute: ActivatedRoute,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private opdWrapperService: OpdWrapperService,
		private location: Location,
		private router: Router
	) {
		super();
	}

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	currentOpenFilter: string = "";

	filterInvestigationClassItems: FilterOption[] = [];
	filterSeverityTypeItems: FilterOption[] = [
		{
			value: SeverityTypeEnum.Normal,
			checked: true,
			label: SeverityTypeEnum.Normal
		},
		{
			value: SeverityTypeEnum.Urgent,
			checked: true,
			label: SeverityTypeEnum.Urgent
		},
		{ value: SeverityTypeEnum.Emergency, checked: true, label: SeverityTypeEnum.Emergency }
	];
	isFilterEmpty: boolean = true;
	filterConfig: Array<IFilterConfig> = [];

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit(): void {
		this.getFilterLabClass();
		this.setTableConfig();
		this.setDefaultPage(this.pageConfig);
		this.setFilterConfig();
		this.activatedRoute.paramMap.pipe(this.pickUntil()).subscribe(params => {
			const id = params.get("id");
			this.idExam = id;
			if (id) {
				this.fetchReportResults(id, {});
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.fetchReportResults(this.idExam, {});
		}, TABLE_LOAD_DELAY);
	}

	getFilterLabClass() {
		this.labService
			.getLabClassType()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: ApiResponse) => {
					this.filterInvestigationClassItems = this.transformResponseToFilterItems(response, "get payer");
				},
				error: error => this.handleError(error, "Error fetching lab class:")
			});
	}

	private transformResponseToFilterItems(response: ApiResponse, logMessage: string): FilterOption[] {
		console.log(logMessage, response);
		if (response.status.code === 1000) {
			return response.data.map(item => ({
				label: item.display,
				value: item.value,
				checked: false
			}));
		} else {
			return [];
		}
	}

	private handleError(error: any, contextMessage: string = "Failed to fetch content items"): void {
		console.error(contextMessage, error);
		this.isLoading = false;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Investigation Class"),
				valueFieldPath: ["lab_class", "title"],
				fieldId: "investigation",
				width: "10%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Item ID"),
				valueFieldPath: ["lab_item", "item_id"],
				fieldId: "lab_item.item_id",
				width: "10%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Investigation name"),
				valueFieldPath: ["lab_item", "title"],
				fieldId: "investigation.id",
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Severity"),
				valueFieldPath: ["severity"],
				fieldId: "severity",
				width: "10%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Order Date & Time"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				cellTemplate: this.datetimeTemplate,
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Reported By"),
				valueFieldPath: ["latestReportedBy"],
				fieldId: "latestReportedBy",
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Approved By"),
				valueFieldPath: ["latestApprovedBy"],
				fieldId: "latestApprovedBy",
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Result Type"),
				valueFieldPath: ["status"],
				fieldId: "status",
				cellTemplate: this.resultType,
				width: "10%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px"
			}
		];
	}

	setCurrentPatient(patientDetail: PatientViewModel) {
		this.currentPatientDetail = patientDetail;
		this.opdWrapperService.setCurrentPatient(patientDetail);
	}

	onFilterToggled(filterName: string) {
		this.currentOpenFilter = this.currentOpenFilter === filterName ? "" : filterName;
	}

	onFilterApply(data: FilterResponse) {
		const items = data.items.filter(item => item.checked).map(item => item.value);
		this.fetchReportResults(this.idExam, { [data.key]: items });
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [{ id: "staffId", value: "Secrch In" }]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const selectSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			staffId: filterData.groupSelectSearch1.selectedItemId === "staffId" ? selectSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		const id = this.activatedRoute.snapshot.paramMap.get("id");
		if (id) {
			this.fetchReportResults(id, {});
		}
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		const id = this.activatedRoute.snapshot.paramMap.get("id");
		if (id) {
			this.fetchReportResults(id, {});
		}
	}

	openTableSettings() {
		const transformedColumns = this.columns.map((column: Column) => ({
			name: column.fieldId,
			visible: true,
			original: column
		}));

		const dialogRef = this.dialog.open(TableSortingColumnComponent, {
			width: "255px",
			data: { columns: transformedColumns }
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((result: TransformedColumn[]) => {
				if (result) {
					this.columns = result.map(column => column.original);
					this.columns.forEach((column: Column) => {
						column.visible = result.find(res => res.name === column.fieldId)?.visible;
					});
				}
			});
	}

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: this.statusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: this.statusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: this.statusEnum.yellow }
	};

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || this.statusEnum.nothing;
	}

	sliceStatus(status: string): string {
		return status.split("_")[0];
	}

	fetchReportResults(id: string, data: any) {
		const filters: any = cleanObj(data);

		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			...filters
		};
		this.labService
			.getOrderReportDetailById(id, this.pageConfig.q.filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.data = this.preprocessData(response.data.examination_details);
					this.department = response.data.department_name;
					this.doctorName = _.uniq(response.data.examination_details.map((item: any) => item.requester_name)).join(
						", "
					);
					this.totalItems = this.data.length;
					this.visitId = response.data.visit_uuid;
					this.patientId = response.data.patient_uuid;
				},
				error: error => {
					console.error("Error fetching order detail", error);
				}
			});
	}

	preprocessData(data: any[]): any[] {
		return data.map(item => {
			const lastReport = item.reports && item.reports.length > 0 ? item.reports[0] : null;
			return {
				...item,
				latestReportedBy: lastReport ? lastReport.reported_by : "-",
				latestApprovedBy: lastReport ? lastReport.approved_by : "-"
			};
		});
	}

	ViewDetail(id: any, status: string, reportId?: any) {
		if (status === LabStatusEnum.MANUAL_IN_PROGRESS) {
			const dialogRef = this.dialog.open(ManualUploadComponent, {
				width: "850px",
				data: {
					examinationId: this.idExam,
					itemId: id,
					reportId: reportId,
					examDetail: this.data
				}
			});
			dialogRef
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe(result => {
					this.fetchReportResults(this.idExam, {});
				});
		} else {
			const dialogRef = this.dialog.open(ReportResultComponent, {
				width: "1200px",
				data: {
					examinationId: this.idExam,
					itemId: id,
					reportId: reportId
				}
			});
			dialogRef
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe(result => {
					this.fetchReportResults(this.idExam, {});
				});
		}
	}

	openPrintReports(row: any) {
		const dialogRef = this.dialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.labService
						.getLabReportPDFPrintByDetailId(row.examination_id, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () =>
					this.labService.getLabReportPDFPrintByExamId(row.examination_id).pipe(map((response: any) => response.data))
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				console.log(`Dialog closed`);
			});
	}

	goBack(): void {
		this.location.back();
	}

	getButtonStatus(row: any): any {
		const hasReports = row.reports && row.reports.length > 0;
		const latestReportApproved = hasReports && row.reports[0].approved_by != "";

		if (row.status === workflowStatus.MANUAL_REPORTED) {
			if (latestReportApproved) {
				return this.statusEnum.success;
			} else {
				return this.statusEnum.none;
			}
		}
		if (row.status === workflowStatus.PENDING) return this.statusEnum.disabled;
		else if (row.status === workflowStatus.MANUAL_INPROGRESS) return this.statusEnum.yellow;
		else if (row.status === workflowStatus.LIS_INPROGRESS) return this.statusEnum.disabled;
		else if (row.status === workflowStatus.LIS_REPORTED) return this.statusEnum.success;

		return this.statusEnum.disabled;
	}

	getDisableStatus(row: any): boolean {
		if (
			row.status === workflowStatus.PENDING ||
			row.status === workflowStatus.IN_PROGRESS ||
			row.status === workflowStatus.LIS_INPROGRESS
		)
			return true;

		return false;
	}

	handleButtonClick(row: any, reportId: any) {
		console.log("reportId", reportId);
		if (this.getDisableStatus(row)) return null;
		return this.ViewDetail(row.id, row.status, row.reports[0]?.id);
	}

	goToResult() {
		this.router.navigate(["/lab/patient-investigation/detail", this.idExam], {
			relativeTo: this.activatedRoute
		});
	}

	protected readonly LabStatusEnum = LabStatusEnum;
}
