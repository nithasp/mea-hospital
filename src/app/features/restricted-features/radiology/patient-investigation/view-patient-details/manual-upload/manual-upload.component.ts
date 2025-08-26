import _ from "lodash";

import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_FORMAT } from "@shared/constants/date-time";
import { SeverityTypeEnum, StatusDetail } from "@shared/enums/lab-x-ray.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { formatDateTime } from "@shared/functions/date.functions";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-manual-upload",
	templateUrl: "./manual-upload.component.html",
	styleUrls: ["./manual-upload.component.scss"]
})
export class ManualUploadComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() control: AbstractControl | null = null;
	FormGroup!: FormGroup;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private RadiologyService: RadiologyAllHttpService,
		public dialogRef: MatDialogRef<ManualUploadComponent>,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private translocoService: TranslocoService,
		private companyWrapperService: CompanyWrapperService,
		private OPDRequestStateService: OPDRequestStateService
	) {
		super();
	}

	uploadedImages: File[] = [];
	previewImages: string[] = [];
	selectedImageIndex: number | null = null;
	selectedImage: string | null = null;
	currentImageIndex: number = 0;
	currentStaffType: string = OpdStaffType.NURSE;
	visitDetail: VisitViewModel;
	isCompleteVisitLoading: boolean;
	isLoading = true;
	organizationId: string;

	zoomLevel = 1;
	magnifierSize = 200;
	magnifierTransform = "";
	showMagnifier = false;

	imageWidth: number = 620;
	imageHeight: number = 300;
	orderResult: any;

	isSaveLoading = false;
	imageIds: number[] = [];

	ngOnInit(): void {
		this.FormGroup = this.fb.group({
			indication: new FormControl(""),
			findings: new FormControl(""),
			impression: new FormControl(""),
			image_ids: new FormControl("")
		});
		if (this.data) {
			this.getOrderResult(this.data.examinationId, this.data.procedureId, this.data);
		}
		this.getCurrentCompany();

		this.visitDetail = this.opdWrapperService.getCurrentVisit();
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
	}

	getCurrentCompany() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response.idUlid;
				}
			});
	}

	getControl(name: string): any {
		return this.FormGroup.get(name);
	}

	getOrderResult(examinationId: string, itemId: string, data: any): void {
		const reportId = ""; // report id
		this.RadiologyService.getOrderReport(examinationId, itemId, reportId).pipe(this.pickFirstOrUntil()).subscribe({
			next:response => {
				this.orderResult = response.data.examination_details;
			},
			error:error => {
				console.error("Error fetching order result", error);
			}
  });
	}

	goToFirstImage() {
		this.currentImageIndex = 0;
	}

	isFirstImage() {
		return this.currentImageIndex === 0;
	}

	previousImage() {
		const countImage = this.uploadedImages.length;
		if (countImage > 0 && this.currentImageIndex > 0) this.currentImageIndex = this.currentImageIndex - 1;
	}

	nextImage() {
		const countImage = this.uploadedImages.length;
		if (countImage !== 0 && this.currentImageIndex < countImage - 1)
			this.currentImageIndex = (this.currentImageIndex + 1) % countImage;
	}

	goToLastImage() {
		const countImage = this.uploadedImages.length;
		if (countImage !== 0) {
			this.currentImageIndex = countImage - 1;
		}
	}

	isLastImage() {
		const countImage = this.uploadedImages.length;
		return this.currentImageIndex === countImage - 1 || countImage === 0;
	}

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: StatusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: StatusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: StatusEnum.yellow }
	};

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
		this.onUploadImage([...files]);
	}

	onFileSelected(event: Event) {
		const file: File | null = _.get(event, "target.files[0]", null);
		if (!file) return;

		this.onUploadImage([file]);
	}

	async onUploadImage(files: File[]) {
		this.uploadedImages.push(...files);
		this.previewImages = await this.mapImage(this.uploadedImages);

		for (const file of files) {
			const formData = new FormData();
			formData.append("file", file);

			this.RadiologyService.uploadOrderFilesImage(formData)
				.then(response => {
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					return response.json();
				})
				.then(data => {
					console.log("Response from server:", data);
					this.imageIds.push(data.data.id);
					this.FormGroup.patchValue({ image_ids: this.imageIds });
				})
				.catch(error => {
					console.error("Error:", error);
				});
		}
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

	zoomIn() {
		this.zoomLevel += 0.1;
	}

	zoomOut() {
		if (this.zoomLevel > 0.1) {
			this.zoomLevel -= 0.1;
		}
	}

	onMouseMove(event: MouseEvent) {
		const imageElement: HTMLImageElement = this.imageElement.nativeElement;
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

	save() {
		this.isSaveLoading = true;
		try {
			if (this.FormGroup.valid) {
				const { findings, image_ids, impression, indication } = this.FormGroup.getRawValue();
				const body = {
					findings,
					image_ids,
					impression,
					indication
				};
				this.RadiologyService.postOrderResult(this.data.examinationId, this.data.procedureId, body).pipe(this.pickFirstOrUntil()).subscribe({
					next:(response: any) => {
						const message = "Uploading Successfuly";
						this.utilityService.showSnackBarCloseLabel(message);
						this.dialogRef.close("reload"); // TODO: need improve future
					},
					error:(error: any) => {
						this.utilityService.displayErrorSnackbar(error);
					}
      });
			}
		} catch (e) {
			this.utilityService.displayErrorSnackbar(e);
		}
		this.isSaveLoading = false;
	}

	closeDialog() {
		this.dialogRef.close("reload");
	}

	protected readonly Array = Array;
	protected readonly formatDateTime = formatDateTime;
	protected readonly DATE_FORMAT = DATE_FORMAT;
}
