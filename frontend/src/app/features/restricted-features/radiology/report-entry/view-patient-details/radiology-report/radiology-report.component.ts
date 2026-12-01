import { map, Observable, of } from "rxjs";
import _ from "lodash";

import { SelectionModel } from "@angular/cdk/collections";
import { Location } from "@angular/common";
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { SeverityTypeEnum, StatusDetail } from "@shared/enums/lab-x-ray.enum";
import { cleanObj } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { ApiResponse } from "@shared/models/interfaces/http/ILab";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { FilterOption, FilterResponse } from "../../../../appointment/shared/filter-checkbox/filter-checkbox.component";
import { RadiologyStatusEnum } from "../../../radiology.enum";
import { PdfPopupComponent } from "../../../shared/pdf-popup/pdf-popup.component";
import { ReportResultComponent } from "../report-result/report-result.component";

// import { CancelRequestedComponent } from "../cancel-requested/cancel-requested.component";

@Component({
	selector: "app-radiology-order",
	templateUrl: "./radiology-report.component.html",
	styleUrl: "./radiology-report.component.scss"
})
export class RadiologyReportComponent extends BaseComponent implements OnInit, OnDestroy {
	protected readonly RadiologyStatusEnum = RadiologyStatusEnum;
	statusEnum = StatusEnum;

	data: any[] = [];
	filterConfig: Array<IFilterConfig> = [];
	columns: any = [];
	examinationId: any;
	isLoading = false;
	doctorName: string;
	isShowCheckInBox: boolean = true;
	filterModalityItems: any[] = [];
	filterSeverityTypeItems: FilterOption[] = [
		{ value: "NORMAL", checked: true, label: "Normal" },
		{
			value: "URGENT",
			checked: true,
			label: "Urgent"
		},
		{ value: "EMERGENCY", checked: true, label: "Emergency" }
	];

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: StatusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: StatusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: StatusEnum.yellow }
	};

	currentOpenFilter: string = "";
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	totalItems$: Observable<number>;
	totalItems: number = 0;
	chipList: string | number | IChipSet[] | null;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;
	note: any;
	department: string;
	showReportButton: boolean = false;
	rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	rowItemSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	ItemSelectedLength: number;
	selectedByModality: string[] = [];

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private radiologyService: RadiologyAllHttpService,
		private location: Location,
		private translocoService: TranslocoService,
		private cd: ChangeDetectorRef,
		private utilityService: UtilityService,
		public dialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.setTableConfig();
		this.getFilterModality();
		this.setDefaultPage(this.pageConfig);
		this.setFilterConfig();
		this.activatedRoute.params.subscribe(params => {
			this.examinationId = params["id"];
			this.fetchOrderDetail(this.examinationId);
		});
	}

	handleCheckIn() {
		if (this.selectedByModality.length === 0) {
			return;
		}
		this.onRISButtonClick(this.selectedByModality);
		this.rowItemSelection.clear();
	}

	openPdfPreview(row: any) {
		const dialogRef = this.dialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.radiologyService
						.getPrintReportPdfDetail(row.examination_id, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () =>
					this.radiologyService.getPrintReportPdf(row.examination_id).pipe(map((response: any) => response.data))
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				console.log(`Dialog closed`);
			});
	}

	handleButtonClick(row: any) {
		return this.ViewDetail(row.examination_id, row.id);
	}

	ViewDetail(examinationId: any, id?: any, reportId?: any, isedited?: string, data?: any): void {
		const dialogRef = this.dialog.open(ReportResultComponent, {
			width: "940px",
			data: {
				examinationId: examinationId,
				procedureId: id,
				isedited,
				data: this.data,
				reportId: reportId
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				this.fetchOrderDetail(this.examinationId, {});
			});
	}

	rowSelectionChanged(selectedRowIds: any[]) {
		this.ItemSelectedLength = selectedRowIds.length;
		const selectedData = selectedRowIds.map(rowId => rowId);
		this.rowItemSelection.clear();
		this.rowItemSelection.select(...selectedData);
		this.selectedByModality = [...selectedData];
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		const id = this.activatedRoute.snapshot.paramMap.get("id");
		if (id) {
			this.fetchOrderDetail(id, {});
		}
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		const id = this.activatedRoute.snapshot.paramMap.get("id");
		if (id) {
			this.fetchOrderDetail(id, {});
		}
	}

	onFilterToggled(filterName: string) {
		this.currentOpenFilter = this.currentOpenFilter === filterName ? "" : filterName;
	}

	onFilterApply(data: FilterResponse) {
		const items = data.items.filter(item => item.checked).map(item => item.value);
		this.fetchOrderDetail(this.examinationId, { [data.key]: items });
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Modality"),
				valueFieldPath: ["modality", "title"],
				fieldId: "modality_title",
				width: "10%",
				sortable: false,
				visible: true
			},
			{
				columnLabel: of("Item ID"),
				valueFieldPath: ["radiology_item", "item_id"],
				fieldId: "radiology_item_item_id",
				width: "10%",
				sortable: false,
				visible: true
			},
			{
				columnLabel: of("Investigation name"),
				valueFieldPath: ["radiology_item", "title"],
				fieldId: "investigation",
				width: "15%",
				sortable: false,
				visible: true
			},
			{
				columnLabel: of("Instruction"),
				valueFieldPath: ["radiology_item", "instruction"],
				fieldId: "instruction",
				width: "15%",
				sortable: false,
				visible: true
			},
			{
				columnLabel: of("Severity"),
				valueFieldPath: ["priority"],
				fieldId: "priority",
				width: "10%",
				sortable: false,
				visible: true
			},
			{
				columnLabel: of("Order Date"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "20%",
				sortable: false,
				visible: true
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "additionalaction",
				width: "50px"
			}
		];
	}

	private setFilterConfig() {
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
							id: "Modality",
							displayValue$: this.translocoService.selectTranslate("Modality", {}, "registration"),
							value: "Modality"
						},
						{
							id: "investigation_name",
							displayValue$: this.translocoService.selectTranslate("Investigation Name", {}, "registration"),
							value: "investigation_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	OnManualUpload(examinationId: any, itemId: any) {
		this.radiologyService
			.patchManualStatus(examinationId, itemId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					console.log("Manual status updated successfully", response);
					console.log("this.examinationId", this.examinationId);
					this.utilityService.showSnackBarCloseLabel("Manual In Processing");
					this.fetchOrderDetail(this.examinationId);
					this.cd.detectChanges();
				},
				error: error => {
					console.error("Error during manual upload", error);
					this.utilityService.showSnackBarCloseLabel("Failed to update manual status");
				}
			});
	}

	private getFilterModality() {
		this.radiologyService
			.getModality()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: ApiResponse) => {
					this.filterModalityItems = this.transformResponseToFilterItems(response, "get payer");
				},
				error: error => this.handleError(error, "Error fetching lab class:")
			});
	}

	private handleError(error: any, contextMessage: string = "Failed to fetch content items"): void {
		console.error(contextMessage, error);
		this.isLoading = false;
	}

	private transformResponseToFilterItems(response: ApiResponse, logMessage: string) {
		console.log(logMessage, response);
		if (response.status.code === 1000) {
			return response.data.map(item => ({
				label: item.display,
				value: item.value
			}));
		} else {
			return [];
		}
	}

	private fetchOrderDetail(id: string, data = {}) {
		this.isLoading = true;
		const filters: any = cleanObj({ ...data });
		this.pageConfig.q.filters = { ...this.pageConfig.q.filters, ...filters };

		this.radiologyService
			.getOrderDetail(id, this.pageConfig.q.filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.data = response.data.examination_details;
					this.isLoading = false;
					this.isShowCheckInBox = this.data.some(
						item =>
							item.status === RadiologyStatusEnum.RIS_IN_PROGRESS ||
							item.status === RadiologyStatusEnum.MANUAL_IN_PROGRESS
					);

					// enum('PENDING', 'IN_PROGRESS', 'RIS_IN_PROGRESS', 'MANUAL_IN_PROGRESS', 'RIS_REPORTED', 'MANUAL_REPORTED', 'CANCELED')
					const showReportStatus = [
						RadiologyStatusEnum.IN_PROGRESS,
						RadiologyStatusEnum.RIS_IN_PROGRESS,
						RadiologyStatusEnum.MANUAL_IN_PROGRESS,
						RadiologyStatusEnum.RIS_REPORTED,
						RadiologyStatusEnum.MANUAL_REPORTED
					];
					this.showReportButton = this.data.some(item => showReportStatus.includes(item.status));
					this.totalItems = response.data.examination_details.length;
					this.department = response.data.department_name;
					this.doctorName = _.uniq(response.data.examination_details.map((item: any) => item.requester_name)).join(
						", "
					);
					this.note = response.data.note;
				},
				error: error => {
					console.error("Error fetching order detail:", error);
					this.utilityService.showSnackBarCloseLabel("Error fetching order detail, Try Again.");
					setTimeout(() => this.cd.detectChanges(), 0);
					this.isLoading = false;
				}
			});
	}

	onRISButtonClick(selectedItem: any[]): void {
		this.radiologyService
			.CheckInWorkflow(selectedItem)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel("Sent to RIS Successfully");
					this.fetchOrderDetail(this.examinationId, {});
					this.cd.detectChanges();
				},
				error: error => {
					console.error("Error during RIS check-in workflow", error);
					this.utilityService.showSnackBarCloseLabel("Failed to send to RIS");
				}
			});
	}

	//
	// CancelRequest(examinationId: any, itemId: any, Investigation: string) {
	// 	const dialogRef = this.dialog.open<CancelRequestedComponent>(CancelRequestedComponent, {
	// 		data: {
	// 			examinationId: this.examinationId,
	// 			procedureId: itemId,
	// 			Investigation: Investigation
	// 		}
	// 	});
	// 	dialogRef
	// 		.afterClosed()
	// 		.pipe(this.pickFirstOrUntil())
	// 		.subscribe(result => {
	// 			if (result === "reload") {
	// 				this.fetchOrderDetail(this.examinationId, {});
	// 				this.cd.detectChanges();
	// 			}
	// 		});
	// }
	//
	// OnCancelReason(cancel_reason: any) {
	// 	const dialogRef = this.dialog.open<CancelRequestedComponent>(CancelRequestedComponent, {
	// 		width: MODAL_WIDTH_XXS,
	// 		data: {
	// 			examinationId: this.examinationId,
	// 			viewreason: true,
	// 			cancel_reason: cancel_reason
	// 		}
	// 	});
	// 	dialogRef
	// 		.afterClosed()
	// 		.pipe(this.pickFirstOrUntil())
	// 		.subscribe(result => {
	// 			if (result === "reload") {
	// 				this.fetchOrderDetail(this.examinationId, {});
	// 				this.cd.detectChanges();
	// 			}
	// 		});
	// }

	goBack(): void {
		this.location.back();
	}

	onReprocessClick(examinationId: any, itemId: any): void {
		const data = {
			status: RadiologyStatusEnum.IN_PROGRESS
		};

		this.radiologyService
			.patchOrderStatus(examinationId, itemId, data)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = "Reprocessing";
					this.utilityService.showSnackBarCloseLabel(message);

					const index = this.data.findIndex(item => item.id === itemId);
					if (index !== -1) {
						this.data[index].status = RadiologyStatusEnum.IN_PROGRESS;
					}

					this.fetchOrderDetail(examinationId, {});
					this.cd.detectChanges();
				},
				error: error => {
					this.utilityService.showSnackBarCloseLabel(error);
				}
			});
	}

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || this.statusEnum.disabled;
	}

	DisplayModalityTitle(index: number): boolean {
		if (index === 0 || this.data[index].status.title !== RadiologyStatusEnum.MANUAL_IN_PROGRESS) {
			return true;
		}
		return false;
	}
}
