import { distinctUntilChanged, filter, finalize, map, startWith, switchMap } from "rxjs";
import { saveAs } from "file-saver";
import { PdfPopupComponent } from "src/app/features/restricted-features/radiology/shared/pdf-popup/pdf-popup.component";

import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { LabXRayWrapperService } from "@shared/services/local-services/wrapper/lab-x-ray-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { LabReportComparisionChartComponent } from "./lab-report-comparision-chart/lab-report-comparision-chart.component";

export interface LabResult {
	itemId: string;
	element: string;
	result: string;
	unit?: string;
	normalRange?: string;
	comment?: string;
	status?: string;
	evaluation?: string;
}

@Component({
	selector: "app-reports",
	templateUrl: "./reports.component.html",
	styleUrls: ["./reports.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }, LabXRayWrapperService]
})
export class ReportsComponent extends BaseComponent implements OnInit {
	public patientUUID: string | null;
	public visitId: string | null;
	public visitDetail: VisitViewModel;
	public organizationId: string;

	isSubmitting: boolean;
	public isExcelDownloading: boolean = false;
	opdStaffTypeEnum = OpdStaffType;
	currentStaffType: string = OpdStaffType.NURSE;
	opdVisitStatusEnum = OpdVisitStatusEnum;

	reportStatus: "default" | "pending" | "reprocess" | "results" = "default";

	selectDate: any[] = [];
	dateControl = new FormControl();

	displayedColumns: string[] = ["itemId", "invElement", "result", "unit", "normalRange", "comment"];

	compareMode: boolean = false;
	dynamicTabContents: any;
	reportSelectedById: any;
	dataSource = new MatTableDataSource<LabResult>([]);
	IsReprocess: any;
	dataSelected: { examination_id: any; examination_detail_id: any; type: any; status: string };
	orderDates: string[] = [];
	resultDates: string[] = [];

	columns: string[] = ["testName"];
	tableData: any[] = [];

	labItemId: any;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private labxrayService: LabXRayWrapperService,
		private route: ActivatedRoute,
		private labService: LabAllHttpService,
		public dialog: MatDialog,
		private cd: ChangeDetectorRef
	) {
		super();
	}

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.LAB_X_RAY_REPORTS);
	isResultLoading: boolean = false;

	private comparisonData: any;
	private selectedItemName: string = "";

	ngOnInit() {
		this.route.paramMap.subscribe(params => {
			this.patientUUID = params.get("patientId");
		});

		this.route.queryParams.subscribe(params => {
			this.visitId = params["visitId"];
		});

		this.visitDetail = this.opdWrapperService.getCurrentVisit();
		this.getCurrentCompany();
		this.fetchData();
	}

	// New structure

	onVisitComplete() {
		throw new Error("Method not implemented.");
	}

	onSaveAll() {
		throw new Error("Method not implemented.");
	}

	public getCurrentCompany() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response.idUlid;
				}
			});
	}

	public fetchData() {
		const filters = {};
		const patientUUID = this.patientUUID;
		this.isResultLoading = true;
		this.labxrayService.getOrderReport(filters, patientUUID).subscribe({
			next: data => {
				this.dynamicTabContents = data;
				this.isResultLoading = false;
				this.cd.detectChanges();
			},
			error: error => {
				console.error("Failed to load order report:", error);
			}
		});
	}

	handleItemSelected(event: { examination_id: any; examination_detail_id: any; type: any; status: any }): void {
		this.dataSelected = event;
		this.getReportSelectedHistory(event.examination_id, event.examination_detail_id, event.type);
		// Update report status based on selection
		switch (event.status) {
			case "IN_PROGRESS":
				this.reportStatus = "pending";
				break;
			case "REPROCESS":
				this.reportStatus = "reprocess";
				break;
			case "REPORTED":
				this.reportStatus = "results";
				break;
			default:
				this.reportStatus = "default";
		}
	}

	public getReportSelectedHistory(examination_id: any, examination_detail_id: any, type: any) {
		const serviceCall =
			type === "Lab"
				? this.labxrayService.getReportLabHistory(examination_id, examination_detail_id)
				: this.labxrayService.getReportXRayHistory(examination_id, examination_detail_id);

		serviceCall.subscribe({
			next: data => {
				const reportData = data.data;
				if (Array.isArray(reportData) && reportData.length > 0) {
					this.selectDate = reportData.map(item => {
						return {
							value: item.report_id,
							viewValue: item.created_at
						};
					});
					// Set initial value
					this.dateControl.setValue(this.selectDate[0].value);

					// Call getReportResults immediately after setting the initial value
					this.getReportResults(examination_id, examination_detail_id, type);
					// this.getCompareResults(labItemId);
				} else {
					this.dateControl.setValue(null);
					this.selectDate = [];
					this.reportSelectedById = [];
				}
			},
			error: error => {
				this.dateControl.setValue(null);
				this.selectDate = [];
				this.reportSelectedById = [];
			}
		});
	}

	public getReportResults(examination_id?: any, examination_detail_id?: any, type?: any) {
		if (type === "Lab") {
			this.dateControl.valueChanges
				.pipe(
					startWith(this.dateControl.value),
					filter(selectedReportId => !!selectedReportId),
					distinctUntilChanged(),
					switchMap(selectedReportId =>
						this.labxrayService.getLabResultByReportId(examination_id, examination_detail_id, selectedReportId)
					)
				)
				.subscribe({
					next: results => {
						this.reportSelectedById = results.data;
						this.labItemId = results.data.examination_detail.lab_item_id;
						this.getCompareResults(this.labItemId);
						this.isResultLoading = false;
						const transformedResults = this.transformResultsForTable(results.data.values, results.data.templates);
						this.dataSource.data = transformedResults;
					},
					error: error => {
						console.error("Failed to load report results for selected date:", error);
					}
				});
		} else {
			this.dateControl.valueChanges
				.pipe(
					startWith(this.dateControl.value),
					filter(selectedReportId => !!selectedReportId),
					distinctUntilChanged(),
					switchMap(selectedReportId =>
						this.labxrayService.getXRayResultByReportId(examination_id, examination_detail_id, selectedReportId)
					)
				)
				.subscribe({
					next: results => {
						this.reportSelectedById = results.data;
						this.isResultLoading = false;
						// const transformedResults = this.transformResultsForTable(results.data.values, results.data.templates);
						// this.dataSource.data = transformedResults;
					},
					error: error => {
						console.error("Failed to load report results for selected date:", error);
					}
				});
		}
	}

	private transformResultsForTable(results: any[], templates: any[]): LabResult[] {
		return results.map(result => {
			let evaluation;
			if (!evaluation) {
				const template = templates.find(t => t.item_id === result.item_id);
				if (template) {
					switch (template.type) {
						case "choice":
							const option = template.options.find((opt: { value: any }) => opt.value === result.value);
							evaluation = option ? option.type : "";
							break;
						case "value":
							const valueNum = parseFloat(result.value);
							const normalLow = parseFloat(template.normal_range.low);
							const normalHigh = parseFloat(template.normal_range.high);
							const criticalLow = parseFloat(template.critical_range.low);
							const criticalHigh = parseFloat(template.critical_range.high);

							if (valueNum < normalLow) {
								evaluation = "Low";
							}
							if (valueNum > normalHigh) {
								evaluation = "High";
							}
							if (valueNum >= normalLow && valueNum <= normalHigh) {
								evaluation = "Normal";
							}
							if (valueNum < criticalLow || valueNum > criticalHigh) {
								evaluation = "Critical";
							}
							break;
						case "text":
							evaluation = "";
							break;
						default:
							console.warn(`Unsupported template type: ${template.type}`);
							evaluation = "";
					}
				} else {
					evaluation = result.evaluation;
				}
			}

			return {
				itemId: result.item_id,
				element: result.item_name,
				result: result.value,
				unit: result.unit || "",
				normalRange: result.normal_range || "",
				comment: result.note || "",
				evaluation
			};
		});
	}

	getChipSetEvaluation(evaluation: string): { status: StatusEnum; iconPrefix: string } {
		const lowerEvaluation = evaluation.toLocaleLowerCase();
		switch (lowerEvaluation) {
			case "low":
				return { status: StatusEnum.yellow, iconPrefix: "drop-down" };
			case "normal":
				return { status: StatusEnum.cyan, iconPrefix: "priority-normal" };
			case "high":
				return { status: StatusEnum.error, iconPrefix: "drop-up" };
			case "critical":
				return { status: StatusEnum.danger, iconPrefix: "angle-double-up" };
			default:
				return { status: StatusEnum.neutral, iconPrefix: "info" };
		}
	}

	getSeverityStatus(severity: string): StatusEnum {
		switch (severity) {
			case "Normal":
				return StatusEnum.cyan;
			case "Urgent":
				return StatusEnum.yellow;
			case "Emergency":
				return StatusEnum.error;
			default:
				return StatusEnum.neutral;
		}
	}

	public getCompareResults(labItemId: any): void {
		this.labxrayService
			.getLabCompare(labItemId, this.patientUUID)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: results => {
					if (results && results.data) {
						this.comparisonData = results.data;
						this.selectedItemName = results.templates[0].item_name;
						this.prepareComparisonData(this.comparisonData);
					} else {
						console.warn("Unexpected response structure:", results);
					}
				},
				error: error => {
					console.error("Failed to load report results for selected date:", error);
				}
			});
	}

	public getCompareResultsExcel(labItemId: any): void {
		this.isExcelDownloading = true;
		this.labxrayService
			.getCompareResultsExcel(labItemId, this.patientUUID, "lab")
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isExcelDownloading = false))
			)
			.subscribe({
				next: result => {
					saveAs(result, "lab-comparision-report.xlsx");
				},
				error: error => {
					console.error("Failed to load report results for selected date:", error);
				}
			});
	}

	public prepareComparisonData(data: any): void {
		this.orderDates = [];
		this.resultDates = [];
		let tableData = new Map<string, any>();

		const reports = data;
		for (const report of reports) {
			this.orderDates.push(report.ordered_at);
			this.resultDates.push(report.reported_at);

			const orderedAt = report.ordered_at;
			const reportedAt = report.reported_at;

			if (!this.orderDates.includes(orderedAt)) {
				this.orderDates.push(orderedAt);
			}
			if (!this.resultDates.includes(reportedAt)) {
				this.resultDates.push(reportedAt);
			}

			report.results.forEach((result: any) => {
				if (!tableData.has(result.item_id)) {
					tableData.set(result.item_id, {
						testName: result.item_name,
						itemId: result.item_id,

						...Object.fromEntries(this.orderDates.map(date => [date, ""])),
						...Object.fromEntries(this.resultDates.map(date => [date, ""]))
					});
				}
				let itemData = tableData.get(result.item_id);
				itemData[reportedAt] = `${result.value} ${result.unit}`;
			});
		}

		this.tableData = Array.from(tableData.values());
		this.columns = ["testName", ...this.resultDates];
	}

	openPrintReports() {
		const dialogRef = this.dialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.labService
						.getLabReportPDFPrintByDetailId(this.reportSelectedById.examination_detail.examination_id, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () =>
					this.labService
						.getLabReportPDFPrintByExamId(this.reportSelectedById.examination_detail.examination_id)
						.pipe(map((response: any) => response.data))
			}
		});

		dialogRef.afterClosed().subscribe(result => {
			console.log(`Dialog closed`);
		});
	}

	public openChart() {
		this.dialog.open(LabReportComparisionChartComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				lineChartData: this.comparisonData,
				labItemName: this.selectedItemName
			}
		});
	}
}
