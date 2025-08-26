import _ from "lodash";

import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ImagePreviewV2Component } from "@shared/components/feature/image-preview-v2/image-preview.v2.component";
import { DATE_FORMAT } from "@shared/constants/date-time";
import { formatDateTime } from "@shared/functions/date.functions";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";

@Component({
	selector: "app-upload-gallary",
	templateUrl: "./upload-gallary.component.html",
	styleUrls: ["./upload-gallary.component.scss"]
})
export class UploadGallaryComponent implements OnInit, OnChanges {
	@ViewChild("imageElement") imageElement: ElementRef;
	@ViewChild("imgPreview") private _imgPreview: ImagePreviewV2Component;
	@Input() isEditMode? = false;
	@Input() imageUrls: string[] = [];

	@Output() imageIdsChange = new EventEmitter<number[]>();

	protected readonly Array = Array;
	protected readonly formatDateTime = formatDateTime;
	protected readonly DATE_FORMAT = DATE_FORMAT;

	uploadedImages: File[] = [];
	previewImages: string[] = [];
	selectedImageIndex: number | null = null;
	selectedImage: string | null = null;
	currentImageIndex: number = 0;

	imageWidth: number = 385;
	imageHeight: number = 185;

	zoomLevel = 1;
	magnifierSize = 200;
	magnifierTransform = "";
	showMagnifier = false;
	imageIds: number[] = [];

	FormGroup!: FormGroup;

	constructor(
		private labService: LabAllHttpService,
		private cdr: ChangeDetectorRef,
		public sharedWrapperService: SharedWrapperService
	) {}

	ngOnInit(): void {
		console.log("in chuild", this.imageUrls);
		this.previewImages = [...this.imageUrls];
		console.log("in previe", this.previewImages);
	}

	preventDefault(event: Event) {
		event.preventDefault();
		event.stopPropagation();
	}

	goToFirstImage() {
		this.currentImageIndex = 0;
	}

	isFirstImage() {
		return this.currentImageIndex === 0;
	}

	previousImage() {
		const countImage = this.previewImages.length;
		if (countImage > 0 && this.currentImageIndex > 0) this.currentImageIndex = this.currentImageIndex - 1;
	}

	nextImage() {
		const countImage = this.previewImages.length;
		if (countImage !== 0 && this.currentImageIndex < countImage - 1)
			this.currentImageIndex = (this.currentImageIndex + 1) % countImage;
	}

	goToLastImage() {
		const countImage = this.previewImages.length;
		if (countImage !== 0) {
			this.currentImageIndex = countImage - 1;
		}
	}

	isLastImage() {
		const countImage = this.previewImages.length;
		return this.currentImageIndex === countImage - 1 || countImage === 0;
	}

	public fetchFile = (filePath: string) => {
		return this.sharedWrapperService.getCmsFile(filePath);
	};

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

	readFileAsDataURL(file: File): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();

			reader.onload = e => resolve(reader.result as string);
			reader.onerror = e => reject(reader.error);

			reader.readAsDataURL(file);
		});
	}

	async mapImage(images: File[]): Promise<string[]> {
		return await Promise.all(images.map(img => this.readFileAsDataURL(img)));
	}

	async onUploadImage(files: File[]) {
		this.uploadedImages.push(...files);

		// const newImages = await this.mapImage(this.uploadedImages);
		// this.previewImages.push(...newImages);
		// this.previewImages = removeDuplicate(this.previewImages);
		files.forEach(file => {
			const formData = new FormData();
			formData.append("file", file);

			this.labService
				.uploadOrderFilesImage(formData)
				.then(response => response.json())
				.then(response => {
					if (response && response.data) {
						const imagePath = response.data.image_path;
						const imageId = response.data.id;
						if (imagePath) {
							setTimeout(() => {
								this.previewImages.push(imagePath);
							}, 1000);
							this.imageIds.push(imageId);
							this.imageIdsChange.emit(this.imageIds);
							this.cdr.detectChanges();
						}
					}
				})
				.catch(error => {
					console.error("Error:", error);
				});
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

	ngOnChanges(changes: SimpleChanges) {
		if (changes["imageUrls"]) {
			console.log("imageUrls changed:", this.imageUrls);
			this.previewImages = [...this.imageUrls];
			this.cdr.detectChanges();
		}
	}
}
