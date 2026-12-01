import { finalize, map } from "rxjs";
import saveAs from "file-saver";
import { PdfPopupComponent } from "src/app/features/restricted-features/radiology/shared/pdf-popup/pdf-popup.component";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { getSeverityStatusColor } from "@shared/functions";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { LabXRayWrapperService } from "@shared/services/local-services/wrapper/lab-x-ray-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface RadiologyForm {
	report_name: string;
	modality: string;
	severity: string;
	order_date: string;
	order_no: string;
	department: string;
	ordering_doctor: string;
	result_date: string;
	reported_by: string;
	approved_by: string;
	indication: string;
	impression: string;
	findings: string;
	pacsLink: string;
}

@Component({
	selector: "app-report-xray-result",
	templateUrl: "./report-xray-result.component.html",
	styleUrls: ["./report-xray-result.component.scss"]
})
export class ReportXrayResultComponent extends BaseComponent implements OnInit {
	@Input() data: any;
	@Input() patientUUID: string | null;
	isCompare = false;
	isLoading = false;

	options: Array<AutoCompleteOption<any>> = [
		{ id: 1, value: "option 1", data: "data1" },
		{
			id: 2,
			value: "option 2",
			data: "data2"
		}
	];
	reportName = "Xray Report";
	form = new FormGroup({
		report_name: new FormControl(""),
		approved_by: new FormControl(""),
		department: new FormControl(""),
		findings: new FormControl(""),
		impression: new FormControl(""),
		indication: new FormControl(""),
		modality: new FormControl(""),
		order_date: new FormControl(""),
		order_no: new FormControl(""),
		ordering_doctor: new FormControl(""),
		reported_by: new FormControl(""),
		result_date: new FormControl(""),
		severity: new FormControl(""),
		pacsLink: new FormControl("")
	});

	historyList: { report_id: string; value: string }[] = [];
	public compareMode: boolean = false;
	public isExcelDownloading: boolean = false;
	public radiologyItemId: number;
	public orderNos: string[] = [];
	public resultDates: string[] = [];
	public columns: string[] = ["testName"];
	public tableData: any[] = [];

	constructor(
		private labXrayService: LabXRayWrapperService,
		private fb: FormBuilder,
		private radiologyService: RadiologyAllHttpService,
		public dialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.labXrayService
			.getReportXRayHistory(this.data.examination_id, this.data.examination_detail_id)
			.subscribe(res => {
				this.historyList = res.data;
				if (this.historyList[0]?.report_id)
					this.getReportByReportId(
						this.data.examination_id,
						this.data.examination_detail_id,
						this.historyList[0]?.report_id
					);
				else this.getExaminationByDetailId(this.data.examination_id, this.data.examination_detail_id);
			});
	}

	getExaminationByDetailId(examinationId: string, examinationDetailId: string) {
		this.isLoading = true;
		this.labXrayService
			.getXrayDetailId(examinationId, examinationDetailId)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe(res => {
				const data = res.data;
				const reportName = `${data.examination_detail.radiology_modality.title} - ${data.examination_detail.radiology_item.title}`;
				this.form.patchValue({
					report_name: reportName,
					department: data.examination_detail.examination.department_name,
					modality: data.examination_detail.radiology_modality.title,
					order_date: data.examination_detail.created_at,
					order_no: data.examination_detail.id,
					ordering_doctor: data.examination_detail.requester_name,
					severity: data.examination_detail.severity
				});
			});
	}

	getReportByReportId(examinationId: string, examinationDetailId: string, reportId: string) {
		this.isLoading = true;
		this.labXrayService
			.getXRayResultByReportId(examinationId, examinationDetailId, reportId)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe(res => {
				const data = res.data;
				const reportName = `${data.examination_detail.radiology_modality.title} - ${data.examination_detail.radiology_item.title}`;
				this.form.patchValue({
					report_name: reportName,
					approved_by: data.approved_by,
					department: data.examination_detail.examination.department_name,
					findings: data.findings,
					impression: data.impression,
					indication: data.indication,
					modality: data.examination_detail.radiology_modality.title,
					order_date: data.examination_detail.created_at,
					order_no: data.examination_detail.id,
					ordering_doctor: data.examination_detail.requester_name,
					reported_by: data.reported_by,
					result_date: data.reported_at,
					severity: data.examination_detail.severity,
					pacsLink: data.pacsLink
				});

				this.radiologyItemId = data.examination_detail.radiology_item_id;

				this.getCompareResults(this.radiologyItemId);
			});
	}

	severityColor(severity: string) {
		return getSeverityStatusColor(severity as SeverityEnum);
	}

	openPrintReports() {
		const dialogRef = this.dialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.radiologyService
						.getPrintReportPdfDetail(this.data.examination_id, this.data.examination_detail_id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () =>
					this.radiologyService.getPrintReportPdf(this.data.examination_id).pipe(map((response: any) => response.data))
			}
		});

		dialogRef.afterClosed().subscribe(result => {
			console.log(`Dialog closed`);
		});
	}

	public getCompareResults(radiologyItemId: any): void {
		this.labXrayService
			.getRadiologyCompare(radiologyItemId, this.patientUUID)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: results => {
					if (results) {
						this.prepareComparisonData(results);
					} else {
						console.warn("Unexpected response structure:", results);
					}
				},
				error: error => {
					console.error("Failed to load report results for selected date:", error);
				}
			});
	}

	public prepareComparisonData(data: any): void {
		this.orderNos = [];
		this.resultDates = [];
		let tableData = new Map<string, any>();

		const reports = data;

		const indications = [],
			findings = [],
			impressions = [],
			pacsLinks = [],
			submttedBy = [];

		for (const report of reports) {
			this.orderNos.push(report.xn);
			this.resultDates.push(report.reported_at);

			const orderNo = report.xn;
			const reportedAt = report.reported_at;

			if (!this.orderNos.includes(orderNo)) {
				this.orderNos.push(orderNo);
			}
			if (!this.resultDates.includes(reportedAt)) {
				this.resultDates.push(reportedAt);
			}

			indications.push({ testName: "indication", value: report.indication });
			findings.push({ testName: "finding", value: report.findings });
			impressions.push({ testName: "impression", value: report.impression });
			pacsLinks.push({ testName: "image_result", value: report.pacsLink });
			submttedBy.push({ testName: "submitted_by", value: report.reported_by });
		}

		tableData.set("indication", indications);
		tableData.set("finding", findings);
		tableData.set("impression", impressions);
		tableData.set("image_result", pacsLinks);
		tableData.set("submitted_by", submttedBy);

		this.tableData = Array.from(tableData.values());
		this.columns = ["testName", ...this.resultDates];
	}

	public getCompareResultsExcel(radiologyItemId: any): void {
		this.isExcelDownloading = true;
		this.labXrayService
			.getCompareResultsExcel(radiologyItemId, this.patientUUID, "radiology")
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isExcelDownloading = false))
			)
			.subscribe({
				next: result => {
					saveAs(result, "radiology-comparision-report.xlsx");
				},
				error: error => {
					console.error("Failed to load report results for selected date:", error);
				}
			});
	}

	protected readonly getSeverityStatusColor = getSeverityStatusColor;
}
