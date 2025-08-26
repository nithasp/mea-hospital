import { forkJoin, Observable, of, Subscriber, TeardownLogic } from "rxjs";
import { mergeMap } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	HostListener,
	Input,
	OnInit,
	Output,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { UploadDocumentEnum, UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getMimeType } from "@shared/functions/utility.functions";
import { IBucketAttachment } from "@shared/models/interfaces/http/IBucketAttachment";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { SharedWrapperService } from "../../../services/global-services/wrapper/shared-wrapper.service";
import { FileUploadV2Component } from "../file-upload v2/file-upload-v2.component";

@Component({
	standalone: true,
	selector: "app-file-upload-gallery",
	templateUrl: "./file-upload-gallery.component.html",
	styleUrls: ["./file-upload-gallery.component.scss"],
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, FileUploadV2Component],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }, SharedWrapperService, SharedHttpService]
})
export class FileUploadGalleryComponent extends BaseControlComponent implements OnInit {
	@Input() maxZoom: number = 2;
	@Input() minZoom: number = 1;
	@Input() isDragging: boolean = true;
	@Input() showThumbnail: boolean = false;
	@Input() showFilename: boolean = true;
	@Input() showControls: boolean = true;
	@Input() maxUploads: number; // maximumn file upload counts
	@Input() isDuplicateCreate = false;
	@Input() uploadDocumentEnum: UploadImageEnum | UploadDocumentEnum;
	@Input() isShowFileUploader: boolean = true;
	@Input() nonFileUploaderTemp!: TemplateRef<any> | null;
	@Input() acceptedFileTypes: string[] = ["image/jpeg", "image/png"];
	@Input() sourceList: IBucketAttachment[];
	@Input() apiUrl: string;
	@Input() showDeletedAction: boolean = true;

	// TODO:: Need to emit with upload services
	@Output() imageSelected = new EventEmitter<File>();
	@Output() imageDeleted = new EventEmitter<number>();

	@HostListener("document:keydown", ["$event"])
	handleKeyboardEvent(event: KeyboardEvent) {
		if (event.key === "Escape") {
			// If the "Esc" key is pressed, set isFullscreen to false
			this.isFullscreen = false;
		}
	}

	imageFiles: File[] = [];
	images: string[] = []; // URLs of the images
	imageNames: string[] = [];
	currentIndex: number = 0;
	currentImageName: string = "";

	isFullscreen: boolean = false;

	zoomLevel: number = 1;
	dragStartX: number = 0;
	dragStartY: number = 0;
	imgPosX: number = 0;
	imgPosY: number = 0;
	private uploadedFiles: File[];

	@ViewChild("imgElement") imgElement: ElementRef<HTMLImageElement>;

	constructor(
		private cdr: ChangeDetectorRef,
		private SharedService: SharedWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		if (this.control?.value?.length > 0) {
			this.blobToImageConvertion();
		}

		if (this.sourceList && this.sourceList.length) {
			this.blobToImageConvertion();
		}
	}

	get paginationDisplay(): string {
		if (this.images.length === 0) {
			return "0 / 0";
		}
		return `${this.currentIndex + 1} / ${this.images.length}`;
	}

	onFilesSelected(event: any): void {
		const files: FileList = event.target.files;
		if (files) {
			const filesToAdd = Math.min(files.length, this.maxUploads - this.imageFiles.length);

			for (let i = 0; i < filesToAdd; i++) {
				const file = files[i];
				if (!this.imageFiles.some(f => f.name === file.name)) {
					this.imageFiles.push(file);
					this.images.push(URL.createObjectURL(file));
					this.imageNames.push(file.name);
				}
			}
			if (this.currentIndex < 0) {
				this.currentIndex = 0;
			}
			if (this.images.length && this.currentIndex === 0) {
				this.setCurrentImageName = this.currentIndex;
			}
		}

		event.target.value = "";
		this.cdr.detectChanges();
	}

	selectImage(index: number): void {
		if (index >= 0 && index < this.imageFiles.length) {
			this.currentIndex = index;
			this.setCurrentImageName = index;
		} else {
			this.currentIndex = -1;
			this.currentImageName = "";
		}
		this.cdr.detectChanges();
	}

	toggleFullscreen(): void {
		this.isFullscreen = !this.isFullscreen;
	}

	goToFirstImage() {
		this.currentIndex = 0;
		this.setCurrentImageName = this.currentIndex;
	}

	nextImage(): void {
		if (this.currentIndex < this.images.length - 1) {
			this.currentIndex++;
		}
		this.setCurrentImageName = this.currentIndex;
	}

	previousImage(): void {
		if (this.currentIndex > 0) {
			this.currentIndex--;
		}
		this.setCurrentImageName = this.currentIndex;
	}

	set setCurrentImageName(index: number) {
		this.currentImageName = this.imageNames[index];
	}

	goToLastImage() {
		this.currentIndex = this.images.length - 1;
	}

	onDragOver(event: DragEvent) {
		event.preventDefault();
		event.stopPropagation();
		this.isDragging = true;
	}

	onDrop(event: DragEvent) {
		this.isDragging = false;
	}

	zoomeOut() {
		if (this.zoomLevel > this.minZoom) {
			this.zoomLevel -= 0.1;
		}
	}
	zoomeIn() {
		if (this.zoomLevel < this.maxZoom) {
			this.zoomLevel += 0.1;
		}
	}

	get isFirstImage() {
		return this.currentIndex <= 0;
	}

	get isLastImage() {
		const countImage = this.images.length;
		return this.currentIndex === countImage - 1 || countImage === 0;
	}

	onMouseDown(event: MouseEvent): void {
		this.isDragging = true;
		this.dragStartX = event.clientX;
		this.dragStartY = event.clientY;
	}

	onMouseMove(event: MouseEvent): void {
		if (!this.isDragging) return;
		const dx = event.clientX - this.dragStartX;
		const dy = event.clientY - this.dragStartY;

		this.imgPosX += dx;
		this.imgPosY += dy;

		this.dragStartX = event.clientX;
		this.dragStartY = event.clientY;
	}

	onMouseUp(): void {
		this.isDragging = false;
	}

	downloadImage(): void {
		const currentImage = this.images[this.currentIndex];
		if (!currentImage) return;

		const a = document.createElement("a");
		a.href = currentImage;
		a.download = this.imageNames[this.currentIndex] || "download";
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
	}

	printImage(): void {
		const currentImage = this.images[this.currentIndex];
		if (!currentImage) return;

		const newWindow = window.open(currentImage);
		newWindow?.focus();
		newWindow?.print();
	}

	deleteImage(): void {
		if (this.currentIndex < 0 || this.currentIndex >= this.images.length) return;
		this.deleteFile();
	}

	deleteFile() {
		if (this.currentIndex >= 0) {
			if (this.sourceList && this.sourceList.length) {
				let value: any = this.sourceList;
				this.SharedService.deleteMedicalDocument(value[this.currentIndex]?.id).subscribe({
					next: () => {
						this.imageDeleted.emit(value[this.currentIndex].id);
						value?.splice(this.currentIndex, 1);
						this.control.patchValue(value);
						this.images.splice(this.currentIndex, 1);
						this.imageFiles.splice(this.currentIndex, 1);
						this.imageNames.splice(this.currentIndex, 1);
						if (this.images.length === 0) {
							this.currentIndex = -1;
							this.currentImageName = "";
						} else if (this.currentIndex >= this.images.length) {
							this.currentIndex = this.images.length - 1;
							this.setCurrentImageName = this.currentIndex;
						}
						this.imageDeleted.emit();
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
			}

			if (this.control.value) {
				let value = this.control.value;
				this.SharedService.deleteDocument(value[this.currentIndex]?.id).subscribe({
					next: () => {
						this.imageDeleted.emit(value[this.currentIndex].id);
						value?.splice(this.currentIndex, 1);
						this.control.patchValue(value);
						this.images.splice(this.currentIndex, 1);
						this.imageFiles.splice(this.currentIndex, 1);
						this.imageNames.splice(this.currentIndex, 1);
						if (this.images.length === 0) {
							this.currentIndex = -1;
							this.currentImageName = "";
						} else if (this.currentIndex >= this.images.length) {
							this.currentIndex = this.images.length - 1;
							this.setCurrentImageName = this.currentIndex;
						}
						this.imageDeleted.emit();
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
			}
		}
	}

	fileAdded(data: File) {
		const file = data;
		this.imageFiles.push(file);
		this.images.push(URL.createObjectURL(file));
		this.imageNames.push(file.name);
		if (this.currentIndex <= 0) {
			this.currentIndex = 0;
		}
		if (this.images.length && this.currentIndex === 0) {
			this.setCurrentImageName = this.currentIndex;
		}
		this.imageSelected.emit();
	}
	private blobToImageConvertion() {
		let observables: Observable<Blob>[] = [];
		if (this.control.value) {
			observables = this.control.value.map((item: any) => {
				return this.SharedService.getDocuments("application/image", `bucket/${item.id}`);
			});
		}

		if (this.sourceList && this.sourceList.length) {
			observables = this.sourceList.map((item: any) => {
				return this.SharedService.getDocuments("application/image", `${this.apiUrl}/${item.id}/download`);
			});
		}

		forkJoin(observables)
			.pipe(
				mergeMap(responses => {
					this.uploadedFiles = [];
					return forkJoin(
						responses.map((res, index) => {
							const item =
								this.sourceList && this.sourceList.length ? this.sourceList[index] : this.control.value[index];
							const fileName = item.original_file_name;
							return this.isDuplicateCreate
								? this.blobToFile(res, fileName).pipe(
										mergeMap(newFile => {
											this.uploadedFiles.push(newFile);
											return this.SharedService.uploadDocument(this.uploadDocumentEnum, newFile);
										})
								  )
								: this.blobToFile(res, fileName).pipe(
										mergeMap(newFile => {
											this.uploadedFiles.push(newFile);
											return of(newFile);
										})
								  );
						})
					);
				})
			)
			.subscribe({
				next: res => {
					if (!this.isDuplicateCreate) {
						this.imageFiles.push(...res);
					} else {
						this.imageFiles.push(...this.uploadedFiles);
					}
					this.imageSelected.emit();
					this.imageFiles.map((file: File) => {
						this.images.push(URL.createObjectURL(file));
						this.imageNames.push(file.name);
					});
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private blobToFile(blob: Blob, fileName: string): Observable<File> {
		return new Observable((observer: Subscriber<File>): TeardownLogic => {
			const reader = new FileReader();
			const onLoadEnd = async () => {
				try {
					const mimeType = await getMimeType(blob);
					const arrayBuffer = reader.result as ArrayBuffer;
					const file = new File([arrayBuffer], fileName, { type: mimeType });
					observer.next(file);
					observer.complete();
				} catch (error) {
					observer.error(error);
				}
			};
			reader.onloadend = onLoadEnd;
			reader.readAsArrayBuffer(blob);
		});
	}
}
