import { map } from "rxjs";
import _ from "lodash";

import { DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectorRef, Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_FORMAT } from "@shared/constants/date-time";
import { SeverityTypeEnum } from "@shared/enums/lab-x-ray.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { formatDateTime } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { PdfPopupComponent } from "../../../../radiology/shared/pdf-popup/pdf-popup.component";

export interface LabData {
	[key: string]: any;

	itemId: string;
	invElement: string;
	result: string;
	unit: string;
	normalRange: string;
	comment: string;
}

export interface HeaderData {
	investigation_class: string; // investigation_class.title
	priority: string; // priority
	orderDate: string; //created_at
	orderNo: string; // id
	requestNo: string;
	department: string;
	orderDoctor: string;
	resultsDate: string; // report_created_at
	reportBy: string; // reports.report_by
	approvedBy: string; // reports.approve_by
}

interface StatusDetail {
	text: string;
	enumValue: any;
}

@Component({
	selector: "app-report-result",
	templateUrl: "./report-result.component.html",
	styleUrls: ["./report-result.component.scss"]
})
export class ReportResultComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() control: AbstractControl | null = null;
	protected readonly Array = Array;
	protected readonly formatDateTime = formatDateTime;
	protected readonly DATE_FORMAT = DATE_FORMAT;
	reportForm: FormGroup;
	is_Reprocess: any;
	selectedReports: any;
	normalRange: any;
	latestReport: any;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private LabAllHttpService: LabAllHttpService,
		private dialogRef: DialogRef<ReportResultComponent>,
		private utilityService: UtilityService,
		public dialog: MatDialog,
		private cdr: ChangeDetectorRef
	) {
		super();
		this.data = data;
		this.initForm();

		this.noteEditorControl = new FormControl();
		this.selectedApprove = new FormControl();
	}

	isSaveLoading = false;
	imageIds: number[] = [];

	isEditMode: boolean = false;
	isLoading = false;
	orderResult: any;
	selectedReport: any = null;
	examinationData: any;

	statusEnum = StatusEnum;

	editNoteFlag = false;
	shortcutEnum = ShortcutEnum;
	opdStaffTypeEnum = OpdStaffType;

	noteEditorControl!: FormControl;
	selectedApprove: FormControl;

	// TODO:: refactors
	headerTitleMap: { [key: string]: string } = {
		itemId: "Item ID",
		invElement: "Inv. Element",
		result: "Result",
		unit: "Unit",
		normalRange: "Normal Range",
		comment: "Comment"
	};

	headerKeys: string[] = Object.keys(this.headerTitleMap);

	patientId: string;
	itemList: any[] = [];

	imageUrlsForGallery: string[] = [];

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: this.statusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: this.statusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: this.statusEnum.yellow }
	};

	get values(): FormArray {
		return this.reportForm.get("results") as FormArray;
	}

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || this.statusEnum.nothing;
	}

	ngOnInit(): void {
		this.LabAllHttpService.getLabResultBySelectedDate(this.data.examinationId, this.data.itemId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.examinationData = response.data;
					this.patientId = this.examinationData.examination.patient_uuid;
					this.latestReport = _.get(this.examinationData, "reports[0]", null);
					this.selectedApprove.setValue(this.latestReport.approved_by || "");
					this.noteEditorControl.setValue(this.latestReport.note || "");

					if (!this.latestReport) return;
					this.getResult(this.data.examinationId, this.data.itemId, this.latestReport.id);
				},
				error: error => {
					console.error("Error fetching order result", error);
				}
			});

		this.LabAllHttpService.getLabReportHistory(this.data.examinationId, this.data.itemId)
			.pipe(this.pickFirstOrUntil())
			.subscribe(response => {
				this.selectedReports = response.data;
				this.selectedReport = response.data[0];
			});
	}

	getStatus(result: any): string {
		const value = parseFloat(result.value);
		const normalRangeParts = result.normal_range.split("-").map(Number);
		const min = normalRangeParts[0];
		const max = normalRangeParts[1];
		const threshold = max * 1.1;

		if (result.critical_range) {
			const criticalRange = result.critical_range.split("-").map(Number);
			const minCritical = criticalRange[0];
			const maxCritical = criticalRange[1];

			if (value >= min && value <= max) {
				return "normal";
			} else if (value < minCritical) {
				return "low_critical";
			} else if (value < min) {
				return "low";
			} else if (value > max && value <= maxCritical) {
				return "high";
			} else {
				return "critical";
			}
		}

		if (value >= min && value <= max) {
			return "normal";
		} else if (value < min) {
			return "low";
		} else if (value > max) {
			return "high";
		} else {
			return "critical";
		}
	}

	onReportSelectionChange(event: any): void {
		const reportId = event.value.report_id;
		if (reportId) {
			this.getResult(this.data.examinationId, this.data.itemId, reportId);
			this.cdr.detectChanges();
		}
	}

	getResult(examinationId: string, itemId: string, reportId: any): void {
		console.log(" cc reportId", reportId);
		this.LabAllHttpService.getLabResultByReportId(examinationId, itemId, reportId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.orderResult = response.data;

					if (this.orderResult && this.orderResult.images) {
						this.imageUrlsForGallery = this.orderResult.images.map((item: any) => encodeURI(item.image_path));
					} else {
						this.imageUrlsForGallery = [];
					}

					this.itemList = [];

					if (this.orderResult?.note) {
						this.noteEditorControl.setValue(this.orderResult.note);
					}
					this.cdr.detectChanges();
				},
				error: error => {
					console.error("Error fetching order result", error);
				}
			});
	}

	onImageIdsChange(newImageIds: number[]) {
		this.imageIds = newImageIds;
	}

	populateTextsFormArray(orderResult: any) {
		const textsArray = this.reportForm.get("results") as FormArray;
		textsArray.clear();

		if (orderResult?.values) {
			for (const item of orderResult.values) {
				const group = this.fb.group({
					id: [item.item_id],
					title: [item.item_name],
					value: [item.value],
					unit: [item.class_item.unit],
					normal_range: [item.normal_range],
					critical_range: [item.critical_range],
					mas_item_id: [item.mas_item_id],
					note: [item.note]
				});
				textsArray.push(group);
			}
		}
	}

	private initForm(): void {
		this.reportForm = this.fb.group({
			results: this.fb.array([]),
			approved_by: [""],
			img_ids: [""],
			note: [""]
		});
	}

	save() {
		this.isLoading = true;

		try {
			const examId = this.data.examinationId;
			const exaDetailId = this.data.itemId;
			const images_ids = [...(this.orderResult?.images?.map((item: any) => item.id) || []), ...this.imageIds];
			const body = {
				results: this.reportForm.getRawValue().results.map((item: any) => {
					return {
						item_id: item.id,
						item_name: item.title,
						value: item.value,
						unit: item.unit,
						normal_range: item.normal_range,
						critical_range: item.critical_range,
						mas_item_id: item.mas_item_id,
						note: item.note
					};
				}),
				img_ids: images_ids,
				note: this.noteEditorControl.value,
				reported_by: this.orderResult?.reported_by,
				approved_by: this.selectedApprove.value
			};
			this.LabAllHttpService.postLabResult(examId, exaDetailId, body)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Update successful!");
						this.closeDialog();
					},
					error: error => {
						this.utilityService.displayErrorSnackbar(error);
					},
					complete: () => {
						this.isLoading = false;
					}
				});
		} catch (e) {
			console.error("save", e);
			this.utilityService.displayErrorSnackbar(e);
			this.isLoading = false;
		}
	}

	closeDialog() {
		this.dialogRef.close();
	}

	toggleEditMode() {
		this.isEditMode = !this.isEditMode;
		console.log("Is Edit Mode:", this.isEditMode);
	}

	openPrintReports(): void {
		const eximId = this.data.examinationId;
		console.log("eximId", eximId);
		const dialogRef = this.dialog.open(PdfPopupComponent, {
			width: "800px",
			hasBackdrop: true,
			data: {
				getData: (item: any, lang: string) =>
					this.LabAllHttpService.getLabPDFPrintByDetailId(eximId, item.id, lang)
						.pipe(this.pickFirstOrUntil())
						.pipe(map((response: any) => response.data.pdf)),
				getList: () => this.LabAllHttpService.getLabPDFPrintByExamId(eximId).pipe(map((response: any) => response.data))
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				console.log(`Dialog closed`);
			});
	}

	onShortcutNoteClick(note: string) {
		const noteWithoutHtml = note.replace(/<[^>]*>/g, "");
		const existingNote = this.noteEditorControl?.getRawValue() || "";
		const shortcutNote = existingNote + (existingNote ? " " : "") + noteWithoutHtml;

		this.noteEditorControl?.setValue(shortcutNote);
		this.resetEditNoteFlag();
	}

	resetEditNoteFlag() {
		this.editNoteFlag = !this.editNoteFlag;
	}
}
