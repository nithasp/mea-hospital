import { map, of } from "rxjs";
import _ from "lodash";

import { SelectionModel } from "@angular/cdk/collections";
import { Location } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnDestroy,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_XL, MODAL_WIDTH_XXS, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { Column, SeverityTypeEnum, StatusDetail, TransformedColumn } from "@shared/enums/lab-x-ray.enum";
import { cleanObj } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { ApiResponse } from "@shared/models/interfaces/http/ILab";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { FilterOption, FilterResponse } from "../../../appointment/shared/filter-checkbox/filter-checkbox.component";
import { TableSortingColumnComponent } from "../../../appointment/shared/table-sorting-column/table-sorting-column.component";
import { PdfPopupComponent } from "../../../radiology/shared/pdf-popup/pdf-popup.component";
import { LabStatusEnum } from "../../lab.enum";
import { PrintStickersTubeComponent } from "../shared/print-stickers-tube/print-stickers-tube.component";

import { CancelRequestedComponent } from "./cancel-requested/cancel-requested.component";

@Component({
	selector: "app-view-patient-details",
	templateUrl: "./view-patient-details.component.html",
	styleUrls: ["./view-patient-details.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewPatientDetailsComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
	@ViewChild("turnaroundTempate") turnaroundTempate: TemplateRef<any>;
	@ViewChild("datetimeTemplate") datetimeTemplate: TemplateRef<any>;

	statusEnum = StatusEnum;
	opened: boolean;
	idExam: any;
	data: any[] = [];
	columns: any = [];
	patientId: string;
	visitId: string;
	note: any;
	currentPatientDetail: PatientViewModel;
	totalItems: number = 0;
	chipList: string | number | IChipSet[] | null;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;
	filterConfig: Array<IFilterConfig> = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	showReportButton: boolean = false;
	groupItemClass: any;
	resultData: any;

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: this.statusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: this.statusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: this.statusEnum.yellow }
	};

	isLoading = false;

	filterInvestigationClassItems: FilterOption[] = [];
	filterSeverityTypeItems: FilterOption[] = [
		{ value: SeverityTypeEnum.Normal, checked: true, label: SeverityTypeEnum.Normal },
		{ value: SeverityTypeEnum.Urgent, checked: true, label: SeverityTypeEnum.Urgent },
		{ value: SeverityTypeEnum.Emergency, checked: true, label: SeverityTypeEnum.Emergency }
	];

	currentOpenFilter: string = "";
	rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	rowItemSelection: SelectionModel<any> = new SelectionModel<any>(true, []);

	itemStatus = new Map<string, boolean>();
	LISStatus: { [key: string]: string } = {};
	public doctorName: string;
	public tabName: string;
	department: string;

	selectedByModality: string[] = [];
	ItemSelectedLength: number;
	isShowCheckInBox: boolean = true;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private opdWrapperService: OpdWrapperService,
		private location: Location,
		private translocoService: TranslocoService,
		private cd: ChangeDetectorRef,
		private utilityService: UtilityService
	) {
		super();
	}

	ngAfterViewInit() {
		// const lab_class_id = this.filterInvestigations.filter(item => item.checked).map(item => item.value);
		// const severity = this.filterSeverityTypeItems.filter(item => item.checked).map(item => item.value);
		setTimeout(() => {
			this.fetchOrderDetail(this.idExam, {});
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
				fieldId: "investigationTitle",
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Investigation name"),
				valueFieldPath: ["lab_item", "title"],
				fieldId: "investigation_class_title",
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Item ID"),
				valueFieldPath: ["lab_item", "item_id"],
				fieldId: "title",
				width: "15%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Turnaround"),
				valueFieldPath: ["turnaround"],
				fieldId: "turnaround",
				cellTemplate: this.turnaroundTempate,
				width: "13%",
				sortable: true,
				visible: true
			},
			// { hide for feature data
			// 	columnLabel: of("Instruction"),
			// 	valueFieldPath: ["instruction"],
			// 	fieldId: "instruction",

			// 	width: "15%",
			// 	sortable: true,
			// 	visible: true
			// },
			{
				columnLabel: of("Severity"),
				valueFieldPath: ["priority"],
				fieldId: "priority",
				width: "10%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Order Date"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				cellTemplate: this.datetimeTemplate,
				width: "20%",
				sortable: true,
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

	ngOnInit() {
		this.getFilterLabClass();
		this.setTableConfig();
		this.setDefaultPage(this.pageConfig);
		this.setFilterConfig();
		this.activatedRoute.paramMap.pipe(this.pickUntil()).subscribe(params => {
			const id = params.get("id");
			this.idExam = id;
			if (id) {
				console.log("exam id", id);
				this.fetchOrderDetail(id, {});
			}
		});
	}

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || this.statusEnum.nothing;
	}

	onFilterToggled(filterName: string) {
		this.currentOpenFilter = this.currentOpenFilter === filterName ? "" : filterName;
	}

	onFilterApply(data: FilterResponse) {
		const items = data.items.filter(item => item.checked).map(item => item.value);
		this.fetchOrderDetail(this.idExam, { [data.key]: items });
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

	fetchOrderDetail(id: string, data?: any) {
		this.cd.detectChanges();
		const { lab_class_id, severity } = data;
		const filters: any = cleanObj({ lab_class_id, severity });
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			...filters
		};

		this.labService
			.getOrderDetailById(id, this.pageConfig.q.filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					// enum('PENDING', 'IN_PROGRESS', 'LIS_IN_PROGRESS', 'MANUAL_IN_PROGRESS', 'LIS_REPORTED', 'MANUAL_REPORTED', 'CANCELED')
					const showReportStatus = [
						LabStatusEnum.IN_PROGRESS,
						LabStatusEnum.LIS_IN_PROGRESS,
						LabStatusEnum.MANUAL_IN_PROGRESS,
						LabStatusEnum.MANUAL_IN_PROGRESS,
						LabStatusEnum.MANUAL_REPORTED
					];
					this.showReportButton = this.data.some(item => showReportStatus.includes(item.status));
					this.resultData = response.data;
					// TODO:: Create ViewModel
					this.data = response.data.examination_details.map(
						(item: { lab_item: { turn_around_time: any }; instruction: any; requester_name: any }) => ({
							...item,
							requester_name: item.requester_name,
							turnaround: item.lab_item?.turn_around_time,
							instruction: item.instruction
						})
					);

					this.patientId = this.resultData.patient_uuid;
					this.visitId = this.resultData.visit_uuid;

					this.doctorName = _.uniq(
						response.data.examination_details.map((item: { requester_name: string }) => item.requester_name)
					).join(", ");
					this.department = response.data.department_name;
					this.totalItems = this.data.length;
					this.groupItemClass = this.groupLabItemsByInvestigationAndClass(this.data);
					this.cd.detectChanges();
					console.log("Order detail fetched successfully", this.data);
				},
				error: error => {
					console.error("Error fetching order detail", error);
				}
			});
	}

	groupLabItemsByInvestigationAndClass(examinationDetails: any[]): any {
		const groupedByClass: any = {};
		examinationDetails.forEach(detail => {
			const labClassId = detail.lab_class.id;
			if (!groupedByClass[labClassId]) {
				groupedByClass[labClassId] = {
					lab_class: detail.lab_class,
					lab_items: []
				};
			}
			groupedByClass[labClassId].lab_items.push(detail.lab_item);
		});

		return groupedByClass;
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

	onLISButtonClick(exam_detail_id: any, examination_id: any): void {
		const listofLISChecked = Array.isArray(exam_detail_id) ? exam_detail_id : [exam_detail_id];
		this.labService
			.PostSendToLIS(listofLISChecked)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					console.log("Workflow created successfully", response);
					const message = "Sent to LIS Successfully";
					this.utilityService.showSnackBarCloseLabel(message);

					const index = this.data.findIndex(item => item.id === examination_id);
					if (index !== -1) {
						this.data[index].lis_status = LabStatusEnum.IN_PROGRESS;
					}

					this.fetchOrderDetail(examination_id, {});
					this.cd.detectChanges();
				},
				error: error => {
					console.error("Error creating workflow", error);
				}
			});
	}

	OnManualUpload(examinationId: any, itemId: any) {
		if (this.IsReprocess) {
			this.IsReprocess[itemId] = false;
		}
		const data = {
			status: LabStatusEnum.MANUAL_IN_PROGRESS
		};
		this.labService
			.patchOrderStatus(examinationId, itemId, data)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = "Manual In Processing";
					this.utilityService.showSnackBarCloseLabel(message);

					const index = this.data.findIndex(item => item.id === itemId);
					if (index !== -1) {
						this.data[index].manual_status = LabStatusEnum.IN_PROGRESS;
					}

					this.fetchOrderDetail(examinationId, {});
					this.cd.detectChanges();
				},
				error: error => {
					// console.error("Error creating workflow", error);
					this.utilityService.showSnackBarCloseLabel(error);
				}
			});
	}

	OnCancelReason(cancel_reason: any) {
		const dialogRef = this.dialog.open<CancelRequestedComponent>(CancelRequestedComponent, {
			width: MODAL_WIDTH_XXS,
			data: {
				examinationId: this.idExam,
				viewreason: true,
				cancel_reason: cancel_reason
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				// console.log("Dialog closed", result);
				if (result === "reload") {
					this.fetchOrderDetail(this.idExam, {});
					this.cd.detectChanges();
				}
			});
	}

	CancelRequest(examinationId: any, itemId: any, Investigation: string) {
		const dialogRef = this.dialog.open<CancelRequestedComponent>(CancelRequestedComponent, {
			data: {
				examinationId: this.idExam,
				procedureId: itemId,
				Investigation: Investigation
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				// console.log("Dialog closed", result);
				if (result === "reload") {
					this.fetchOrderDetail(this.idExam, {});
					this.cd.detectChanges();
				}
			});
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

	setCurrentPatient(patientDetail: PatientViewModel) {
		this.currentPatientDetail = patientDetail;
		this.opdWrapperService.setCurrentPatient(patientDetail);
	}

	goBack(): void {
		this.location.back();
	}

	openPdfPreview() {
		const id = this.idExam;
		const dialogRef = this.dialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.labService
						.getLabPDFPrintByDetailId(id, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () => this.labService.getLabPDFPrintByExamId(id).pipe(map((response: any) => response.data))
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				console.log(`Dialog closed`);
			});
	}

	IsReprocess: { [id: number]: boolean } = {};

	onReprocessClick(examinationId: any, itemId: any): void {
		this.IsReprocess[itemId] = true;
		const data = {
			status: LabStatusEnum.IN_PROGRESS
		};

		this.labService
			.patchOrderStatus(examinationId, itemId, data)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = "Reprocessing";
					this.utilityService.showSnackBarCloseLabel(message);

					const index = this.data.findIndex(item => item.id === itemId);
					if (index !== -1) {
						this.data[index].status = LabStatusEnum.IN_PROGRESS;
					}

					this.fetchOrderDetail(examinationId, {});
					this.cd.detectChanges();
				},
				error: error => {
					// console.error("Error creating workflow", error);
					this.utilityService.showSnackBarCloseLabel(error);
				}
			});
	}

	getItemKey(row: any, key: any) {
		return JSON.stringify({ id: row.id, key });
	}

	DisplayCheckbox(row: any): boolean {
		return this.data.some(
			item =>
				item.investigationTitle === row &&
				item.manual_status === LabStatusEnum.PENDING &&
				!item.canceled_at &&
				item.status !== LabStatusEnum.PENDING
		);
	}

	onItemSelect(item: string, checked: boolean) {
		// Access the examination ID
		const SelectedinvestigationId = item;
		// console.log("investigation ID:", SelectedinvestigationId);
		// console.log("checked", checked);

		if (checked) {
			const matchingIds: number[] = [];
			// Find all matching IDs for the selected
			this.data.forEach(row => {
				if (row.id === SelectedinvestigationId) {
					matchingIds.push(row.id);
				}
			});

			if (matchingIds.length > 0) {
				matchingIds.forEach(id => {
					// Matching IDs found,
					const selectedValue = id.toString();
					if (!this.selectedByModality.includes(selectedValue)) {
						this.selectedByModality.push(selectedValue);
					}
				});
			} else {
				console.log("No matching IDs found for the given investigation ID.");
			}
		} else {
			const matchingIds = this.data
				.filter(row => row.investigation_id === SelectedinvestigationId)
				.map(row => row.id.toString());

			this.selectedByModality = this.selectedByModality.filter(id => !matchingIds.includes(id));
		}
		this.rowSelectionChanged(this.selectedByModality);
	}

	rowSelectionChanged(data: any[]) {
		this.ItemSelectedLength = data.length;
		this.rowSelection = this.idExam;
		const selectedData = data.map(rowId => `${this.rowSelection},${rowId}`);
		// console.log("Final selectedData:", selectedData);
		this.rowItemSelection.select(...selectedData);
	}

	handleCheckIn() {
		if (this.rowItemSelection.hasValue()) {
			this.selectedByModality.forEach((selectedItem: any) => {
				this.onLISButtonClick(this.idExam, selectedItem);
			});
		}
	}

	goToReportEntry() {
		this.router.navigate(["/lab/report-entry/detail", this.idExam], {
			relativeTo: this.activatedRoute
		});
	}

	openStickerTube(examId: number, row: any) {
		this.labService
			.getStickerInfo(examId)
			.pipe(this.pickFirstOrUntil())
			.subscribe(response => {
				const selectedIndex = response.data.findIndex(
					(item: any) => item.specimen_id === row.lab_item.specimen.specimen_id
				);
				const dialogRef = this.dialog.open<PrintStickersTubeComponent>(PrintStickersTubeComponent, {
					data: {
						data: response.data,
						selectedSpecimenIndex: selectedIndex
					},

					width: DIALOG_WIDTH_XL,
					autoFocus: false
				});
				dialogRef
					.afterClosed()
					.pipe(this.pickFirstOrUntil())
					.subscribe(result => {
						if (result === "reload") {
							this.fetchOrderDetail(this.idExam);
							this.cd.detectChanges();
						}
					});
			});
	}

	protected readonly LabStatusEnum = LabStatusEnum;
}
