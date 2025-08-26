import { DialogRef } from "@angular/cdk/dialog";
import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_FORMAT } from "@shared/constants/date-time";
import { SeverityTypeEnum, StatusDetail } from "@shared/enums/lab-x-ray.enum";
import { formatDateTime } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-manual-upload",
	templateUrl: "./manual-upload.component.html",
	styleUrls: ["./manual-upload.component.scss"]
})
export class ManualUploadComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() control: AbstractControl | null = null;
	ReportForms!: FormGroup;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private labService: LabAllHttpService,
		private dialogRef: DialogRef<ManualUploadComponent>,
		private utilityService: UtilityService
	) {
		super();
		this.data = data;
	}

	uploadedImages: File[] = [];
	previewImages: string[] = [];
	selectedImageIndex: number | null = null;
	selectedImage: string | null = null;
	currentImageIndex: number = 0;

	zoomLevel = 1;
	magnifierSize = 200;
	magnifierTransform = "";
	showMagnifier = false;

	imageWidth: number = 523.97;
	imageHeight: number = 300;
	orderResult: any;

	isSaveLoading = false;
	imageIds: number[] = [];

	headerTitleMap: { [key: string]: string } = {
		itemId: "Item ID",
		invElement: "Inv. Element",
		result: "Result",
		unit: "Unit",
		normalRange: "Normal Range",
		comment: "Comment"
	};

	headerKeys: string[] = Object.keys(this.headerTitleMap);
	activeTab: string = "inLab";
	// mockup appover
	public options: any[] = [{ value: "John Doe" }, { value: "Jane Doe" }];
	public defaultSelected: FormControl;

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: StatusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: StatusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: StatusEnum.yellow }
	};

	setActiveTab(tab: string, event?: Event): void {
		if (event) {
			event.preventDefault();
			event.stopPropagation();
		}
		this.activeTab = tab;
	}

	ngOnInit(): void {
		this.ReportForms = this.fb.group({
			items: this.fb.array([])
		});

		this.defaultSelected = new FormControl("John Doe");

		if (this.data) {
			this.getReportDetails(this.data.examinationId, this.data.procedureId);
		}
	}

	getControl(name: string): any {
		return this.ReportForms.get(name);
	}

	// getLabResultByItemId

	getReportDetails(examinationId: string, itemId: string): void {
		this.labService
			.getOrderResult(examinationId, itemId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.orderResult = response.data;
					const items = this.orderResult?.investigation_class?.class_item;
					if (items) {
						this.populateForm(items);
					} else {
						console.warn("class_item is not available");
					}
				},
				error: error => {
					console.error("Error fetching order result", error);
				}
			});
	}

	populateForm(items: any[]): void {
		const itemsFGs = items.map(item =>
			this.fb.group({
				id: [item.id],
				title: [item.title],
				type: [item.type],
				unit: [item.unit],
				normal_range: [item.normal_range],
				optional: item.optional || "",
				comment: [""]
			})
		);
		const itemsFormArray = this.fb.array(itemsFGs);
		this.ReportForms.setControl("items", itemsFormArray);
	}

	get items(): FormArray {
		return this.ReportForms.get("items") as FormArray;
	}

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || StatusEnum.nothing;
	}

	save() {
		this.isSaveLoading = true;
		try {
			if (this.ReportForms.valid) {
				console.log("xx", this.ReportForms.getRawValue());
				console.log("this.data", this.data);

				const examinationId = this.data.examinationId;
				const itemId = this.orderResult.id;
				const result_in_array = this.ReportForms.getRawValue().items.map(
					(item: { id: any; optional: any; comment: any }) => ({
						id: item.id.toString(),
						value: item.optional,
						comment: item.comment
					})
				);
				const data = {
					result: JSON.stringify(result_in_array),
					report_by: "Dr. Keds",
					note: "node mockup",
					img_ids: "1",
					is_reprocess: this.data.flagprocess
				};
				console.log("dataBody", data);
				this.labService
					.postOrderResult(examinationId, itemId, data)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						next: response => {
							console.log("Successfully posted order result", response);
							const message = "Successfully posted order result";
							this.closeDialog();
							this.utilityService.showSnackBarCloseLabel(message);
						},
						error: error => {
							console.error("Error posting order result", error);
							this.utilityService.displayErrorSnackbar(error);
						}
					});
			}
		} catch (e) {
			console.error(e);
			this.utilityService.displayErrorSnackbar(e);
		}
		this.isSaveLoading = false;
	}

	closeDialog() {
		this.dialogRef.close();
	}

	protected readonly Array = Array;
	protected readonly formatDateTime = formatDateTime;
	protected readonly DATE_FORMAT = DATE_FORMAT;
}
