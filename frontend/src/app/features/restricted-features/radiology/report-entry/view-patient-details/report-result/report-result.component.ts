import _ from "lodash";

import { DialogRef } from "@angular/cdk/dialog";
import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { ImagePreviewV2Component } from "@shared/components/feature/image-preview-v2/image-preview.v2.component";
import { DATE_FORMAT } from "@shared/constants/date-time";
import { SeverityTypeEnum, StatusDetail } from "@shared/enums/lab-x-ray.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { removeDuplicate } from "@shared/functions";
import { formatDateTime } from "@shared/functions/date.functions";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { ManualUploadComponent } from "../../../patient-investigation/view-patient-details/manual-upload/manual-upload.component";

@Component({
	selector: "app-report-result",
	templateUrl: "./report-result.component.html",
	styleUrls: ["./report-result.component.scss"]
})
export class ReportResultComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@ViewChild("imgPreview") private _imgPreview: ImagePreviewV2Component;
	@Input() control: AbstractControl | null = null;
	FormGroup!: FormGroup;
	isEditedResult: string;

	protected readonly Array = Array;
	protected readonly formatDateTime = formatDateTime;
	protected readonly DATE_FORMAT = DATE_FORMAT;
	headerTab: any;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private RadiologyService: RadiologyAllHttpService,
		private dialogRef: DialogRef<ManualUploadComponent>,
		private router: Router,
		private utilityService: UtilityService,
		public sharedWrapperService: SharedWrapperService
	) {
		super();
		this.data = data;
		console.log("results this.data", this.data);
		this.isEditedResult = data.isedited;
		console.log(" this.isEditedResult", this.isEditedResult);
	}

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: StatusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: StatusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: StatusEnum.yellow }
	};

	uploadedImages: File[] = [];
	uploadedFiles: File[] = [];
	previewImages: string[] = [];
	selectedImageIndex: number | null = null;
	selectedImage: string | null = null;
	currentImageIndex: number = 0;

	zoomLevel = 1;
	magnifierSize = 200;
	magnifierTransform = "";
	showMagnifier = false;

	imageWidth: number = 590;
	imageHeight: number = 300;
	orderResult: any[] = [];
	selectedReport: any = null;

	isSaveLoading = false;
	imageIds: number[] = [];

	isEditMode: boolean = false;
	imagePaths: string[] = [];

	currentStaffType: string = OpdStaffType.NURSE;
	visitDetail: VisitViewModel;

	reportID: string;

	ngOnInit(): void {
		this.FormGroup = this.fb.group({
			indication: new FormControl(""),
			findings: new FormControl(""),
			impression: new FormControl(""),
			img_ids: new FormControl(""),
			reported_by: new FormControl(this.data.data[0].requester_name),
			approved_by: new FormControl(this.data.data[0].requester_name)
		});
		this.getOrderResult(this.data.examinationId, this.data.procedureId, this.data.reportId);

		this.fetchFile = (filePath: string) => {
			return this.sharedWrapperService.getCmsFile(filePath);
		};
	}

	getControl(name: string): FormControl {
		return this.FormGroup.get(name) as FormControl;
	}

	getOrderResult(examinationId: string, itemId: string, report: string): void {
		if (report) {
			this.RadiologyService.getOrderReport(examinationId, itemId, report)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.previewImages = response.data.images.map((img: { image_path: any }) => img.image_path);
						this.headerTab = response.data.examination_detail;
						this.orderResult = this.data.data;
						this.imageIds = response.data.images.map((img: { id: any }) => img.id);
						if (this.orderResult && this.orderResult.length > 0) {
							this.orderResult.forEach(result => {
								result.reports.sort(
									(a: { created_at: string | number | Date }, b: { created_at: string | number | Date }) =>
										new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
								);
							});

							// Default to the first report of the first orderResult, assuming orderResult is sorted or there's only one
							this.selectedReport = this.orderResult[0].reports[0];
							this.reportID = this.selectedReport.id;
							this.updateFormFields();
						}
					},
					error: error => {
						console.error("Error fetching order result", error);
						this.isEditMode = true;
					}
				});
		} else {
			this.headerTab = this.data.data[0];
			this.isEditMode = true;
		}
	}

	updateFormFields() {
		if (this.selectedReport) {
			this.reportID = this.selectedReport.id;
			this.FormGroup.patchValue({
				indication: this.selectedReport.indication,
				findings: this.selectedReport.findings,
				impression: this.selectedReport.impression,
				reported_by: this.selectedReport.reported_by,
				img_ids: this.selectedReport.image_ids,
				approved_by: this.selectedReport.approved_by
			});
			this.imagePaths = this.selectedReport?.images?.map((img: { image_path: any }) => img.image_path) || [];
			console.log("this.imagePaths", this.imagePaths);
		}
	}

	getCurrentImage(): any {
		if (this.previewImages.length > 0) {
			// return this.uploadedImages[this.currentImageIndex];

			return this.previewImages[this.currentImageIndex];
		}
		return null;
	}

	private getCountImage(): number {
		return this.previewImages.length;
	}

	goToFirstImage(): void {
		this.currentImageIndex = 0;
	}

	isFirstImage(): boolean {
		return this.currentImageIndex === 0;
	}

	previousImage(): void {
		if (this.getCountImage() > 0 && this.currentImageIndex > 0) {
			this.currentImageIndex--;
		}
	}

	nextImage(): void {
		const countImage = this.getCountImage();
		if (countImage > 0 && this.currentImageIndex < countImage - 1) {
			this.currentImageIndex++;
		}
	}

	goToLastImage(): void {
		const countImage = this.getCountImage();
		if (countImage > 0) {
			this.currentImageIndex = countImage - 1;
		}
	}

	isLastImage(): boolean {
		const countImage = this.getCountImage();
		return this.currentImageIndex === countImage - 1 || countImage === 0;
	}

	zoomIn() {
		this.zoomLevel += 0.1;
	}

	zoomOut() {
		if (this.zoomLevel > 0.1) {
			this.zoomLevel -= 0.1;
		}
	}

	onMouseMove(event: MouseEvent) {
		const imageElement: HTMLImageElement = this._imgPreview?.imageElement.nativeElement;
		if (!imageElement) return;
		const rect = imageElement.getBoundingClientRect();
		const scaleX = (imageElement.naturalWidth / rect.width) * this.zoomLevel;
		const scaleY = (imageElement.naturalHeight / rect.height) * this.zoomLevel;

		const x = event.clientX - rect.left - window.pageXOffset;
		const y = event.clientY - rect.top - window.pageYOffset;

		const bgX = -(x * scaleX - this.magnifierSize / 2);
		const bgY = -(y * scaleY - this.magnifierSize / 2);

		this.magnifierTransform = `translate(${x - this.magnifierSize / 2}px, ${y - this.magnifierSize / 2}px)`;
		this.showMagnifier = true;

		const magnifierElement = document.querySelector(".magnifier") as HTMLElement;
		if (magnifierElement) {
			magnifierElement.style.backgroundPosition = `${bgX}px ${bgY}px`;
		}
	}

	onMouseLeave() {
		this.showMagnifier = false;
	}

	getBackgroundSize(): string {
		if (this.imageElement?.nativeElement) {
			const img: HTMLImageElement = this.imageElement.nativeElement;
			return `${img.naturalWidth * this.zoomLevel}px ${img.naturalHeight * this.zoomLevel}px`;
		}
		return "auto";
	}

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || StatusEnum.nothing;
	}

	preventDefault(event: Event) {
		event.preventDefault();
		event.stopPropagation();
	}

	onDragLeave(event: Event) {
		this.preventDefault(event);
	}

	onFileDropped(event: any) {
		this.preventDefault(event);
		const files = event.dataTransfer.files;
		this.onUploadImage([...files]).then(async () => {
			this.uploadedImages.push(...this.uploadedFiles);
			const newImages = await this.mapImage(this.uploadedImages);
			this.previewImages.push(...newImages);
			this.previewImages = removeDuplicate(this.previewImages);
		});
	}

	onFileSelected(event: Event) {
		const file: File | null = _.get(event, "target.files[0]", null);
		if (!file) return;

		this.onUploadImage([file]).then(async () => {
			this.uploadedImages.push(...this.uploadedFiles);
			const newImages = await this.mapImage(this.uploadedImages);
			this.previewImages.push(...newImages);
			this.previewImages = removeDuplicate(this.previewImages);
		});
	}

	async onUploadImage(files: File[]): Promise<void> {
		this.uploadedFiles = _.cloneDeep(files);

		const uploadPromises = files.map(file => {
			const formData = new FormData();
			formData.append("file", file);

			return this.RadiologyService.uploadOrderFilesImage(formData)
				.then(response => {
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					return response.json();
				})
				.then(data => {
					this.imageIds.push(data.data.id);
					console.log("this.imageIds", this.imageIds);
					this.FormGroup.patchValue({ img_ids: this.imageIds });
				});
		});

		// Wait for all file uploads to complete
		await Promise.all(uploadPromises);
	}

	async mapImage(images: File[]): Promise<string[]> {
		return await Promise.all(images.map(img => this.readFileAsDataURL(img)));
	}

	readFileAsDataURL(file: File): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();

			reader.onload = e => resolve(reader.result as string);
			reader.onerror = e => reject(reader.error);

			reader.readAsDataURL(file);
		});
	}

	selectImage(image: string, index: number) {
		this.selectedImage = image;
		this.selectedImageIndex = index;
	}

	save() {
		this.isSaveLoading = true;

		try {
			if (this.FormGroup.valid) {
				const { findings, img_ids, impression, indication, reported_by, approved_by } = this.FormGroup.getRawValue();
				const body = { findings, img_ids, impression, indication, reported_by, approved_by };

				this.RadiologyService.postOrderResult(this.data.examinationId, this.data.procedureId, body)
					.pipe(this.pickFirstOrUntil())
					.subscribe(this.handleResponse.bind(this), this.handleError.bind(this));
			}
		} catch (error) {
			console.error(error);
		} finally {
			this.isSaveLoading = false;
		}
	}

	private handleResponse(response: any) {
		// console.log("Response:", response);
		const successMessage = "Successfully update order result";
		this.utilityService.showSnackBarCloseLabel(successMessage);
		this.dialogRef.close();
	}

	private handleError(error: any) {
		console.error("Error:", error);
		this.utilityService.displayErrorSnackbarWithMessage(error);
	}

	closeDialog() {
		this.dialogRef.close();
	}

	EditMode() {
		this.isEditMode = true;
	}

	backToView() {
		if (this.isEditedResult === "edit") {
			this.closeDialog();
		}
		this.isEditMode = false;
	}

	get paginationDisplay(): string {
		const totalImages = this.previewImages.length;
		return `${this.currentImageIndex + 1} / ${totalImages}`;
	}

	public fetchFile = (filePath: string) => {
		return this.sharedWrapperService.getCmsFile(filePath);
	};
}
