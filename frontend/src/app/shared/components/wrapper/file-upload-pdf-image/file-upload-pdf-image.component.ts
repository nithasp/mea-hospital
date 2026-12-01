import { EMPTY, forkJoin, from, Observable, of, Subscriber, TeardownLogic } from "rxjs";
import { catchError, finalize, mergeMap, retry, switchMap, takeUntil } from "rxjs/operators";
import { PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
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
import { PDF_MIME_TYPE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UploadDocumentEnum, UploadImageEnum } from "@shared/enums/upload-file.enum";
import { createImageSrc, getMimeType } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { IsEmptyPipe } from "../../../pipes/is-empty.pipe";
import { SharedWrapperService } from "../../../services/global-services/wrapper/shared-wrapper.service";
import { FileUploadV2Component } from "../file-upload v2/file-upload-v2.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { base64ToBlob } from "@shared/functions";

@Component({
	standalone: true,
	selector: "app-file-upload-pdf-image",
	templateUrl: "./file-upload-pdf-image.component.html",
	styleUrls: ["./file-upload-pdf-image.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }, SharedWrapperService, SharedHttpService],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		FileUploadV2Component,
		PdfViewerModule,
		IsEmptyPipe,
		LoaderContentComponent
	]
})
export class FileUploadPdfImageComponent extends BaseControlComponent implements OnInit, AfterViewInit {
	@Input() maxZoom: number = 2;
	@Input() minZoom: number = 1;
	@Input() maxSize: number = 2; // MB
	@Input() isDragging: boolean = true;
	@Input() showThumbnail: boolean = false;
	@Input() showFilename: boolean = true;
	@Input() showControls: boolean = true;
	@Input() maxUploads: number = 10; // maximumn file upload counts
	@Input() isDuplicateCreate = false;
	@Input() uploadDocumentEnum: UploadImageEnum | UploadDocumentEnum;
	@Input() isShowFileUploader: boolean = true;
	@Input() nonFileUploaderTemp!: TemplateRef<any> | null;
	@Input() acceptedFileTypes: string[] = ["image/jpeg", "image/png", "application/pdf"];
	@Input() imageFiles: File[] | any = [];

	// @Input() acceptedFileTypes: string[] = ["image/jpeg", "image/png"];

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

	images: any = []; // URLs of the images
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

	ngAfterViewInit() {
		setTimeout(() => {}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		if (this.imageFiles.length > 0) {
			const obs$: Array<Observable<any>> = [];

			for (const item of this.imageFiles) {
				// this.isShowFileUploader = false;
				obs$.push(
					this.SharedService.getDocuments(
						item.original_file_name.includes(".pdf") ? "application/pdf" : "application/image",
						`or_request/or_bucket/${item.id}/download`
					).pipe(
						retry(1),
						catchError(err => {
							this.utilityService.displayErrorSnackbarWithMessage(err.error.data);

							return EMPTY;
						}),
						switchMap(res => {
							return from(
								createImageSrc(res).then(src => {
									if (item.original_file_name.includes("pdf")) {
										this.images.push({ type: "pdf", data: src }); // Store as an object with type and data
									} else {
										this.images.push({ type: "image", data: src }); // Store as an object with type and data
									}
									this.imageNames.push(item.original_file_name);
									if (this.currentIndex <= 0) {
										this.currentIndex = 0;
									}
									if (this.images.length && this.currentIndex === 0) {
										this.setCurrentImageName = this.currentIndex;
									}
									// this.isShowFileUploader = true;
									this.imageSelected.emit();
									this.cdr.markForCheck();
								})
							);
						})
					)
				);
			}

			this.isLoading = true;
			this.cdr.markForCheck();

			forkJoin(obs$)
				.pipe(
					finalize(() => {
						this.isLoading = false;
						this.cdr.markForCheck();
					}),
					takeUntil(this.unsubscribe$)
				)
				.subscribe();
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
				if (!this.imageFiles.some((f: { name: string }) => f.name === file.name)) {
					this.imageFiles.push(file);
					if (file.type.includes("pdf")) {
						const fileUrl = URL.createObjectURL(file); // Create a blob URL for the PDF
						this.images.push({ type: "pdf", data: fileUrl }); // Store as an object with type and data
					} else if (file.type.includes("image")) {
						const imageUrl = URL.createObjectURL(file);
						this.images.push({ type: "image", data: imageUrl }); // Store as an object with type and data
					}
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

	isPdf(file: any): boolean {
		return file.type === "pdf";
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
		const currentImage = this.images[this.currentIndex].data;
		if (!currentImage) return;

		const link = document.createElement("a");
		link.href = currentImage;
		link.download = this.currentImageName || "download";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	}

	printImage(): void {
    const self = this;
		const currentImage = this.images[this.currentIndex];
		if (!currentImage) return;

		currentImage.isPrinting = true;

		const blob = base64ToBlob(currentImage.data, currentImage.type === "pdf" ? PDF_MIME_TYPE : undefined);
		const blobURL = URL.createObjectURL(blob);

		const iframe = document.createElement("iframe");
		document.body.appendChild(iframe);

		iframe.style.display = "none";
		iframe.src = blobURL;
		iframe.onload = function () {
			setTimeout(function () {
				currentImage.isPrinting = false;
				iframe.focus();
				iframe?.contentWindow?.print();
        self.cdr.markForCheck();
			}, 0);
		};

		// printJS(blob);
		// const newWindow = window.open(blobUrl);
		// newWindow?.focus();
		// newWindow?.print();

		// const iframe = document.createElement("iframe");
		// iframe.style.display = "none";
		// iframe.src = blobUrl;
		// document.body.appendChild(iframe);
		// iframe.contentWindow?.print();
	}

	deleteImage(): void {
		if (this.currentIndex < 0 || this.currentIndex >= this.images.length) return;
		this.deleteFile();
	}

	deleteFile() {
		if (this.currentIndex >= 0) {
			const value = this.control.value;
			this.SharedService.deleteDocumentV2(value[this.currentIndex]?.id, "or_request/or_bucket").subscribe({
				next: () => {
					this.imageDeleted.emit(value[this.currentIndex].id);
					value?.splice(this.currentIndex, 1);
					this.control.patchValue(value);
					this.images.splice(this.currentIndex, 1);
					//  	this.imageFiles.splice(this.currentIndex, 1);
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

	fileAdded(data: File) {
		const file = data;
		this.imageFiles.push(file);
		if (file.type.includes("pdf")) {
			const fileUrl = URL.createObjectURL(file); // Create a blob URL for the PDF
			this.images.push({ type: "pdf", data: fileUrl }); // Store as an object with type and data
		} else if (file.type.includes("image")) {
			const imageUrl = URL.createObjectURL(file);
			this.images.push({ type: "image", data: imageUrl }); // Store as an object with type and data
		}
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
		const observables: Observable<Blob>[] = this.control.value.map((item: any) => {
			return this.SharedService.getDocuments("application/image", `bucket/${item.id}`);
		});
		forkJoin(observables)
			.pipe(
				mergeMap(responses => {
					this.uploadedFiles = [];
					return forkJoin(
						responses.map((res, index) => {
							const item = this.control.value[index];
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
						if (file.type.includes("pdf")) {
							const fileUrl = URL.createObjectURL(file); // Create a blob URL for the PDF
							this.images.push({ type: "pdf", data: fileUrl }); // Store as an object with type and data
						} else if (file.type.includes("image")) {
							const imageUrl = URL.createObjectURL(file);
							this.images.push({ type: "image", data: imageUrl }); // Store as an object with type and data
						}
						// this.images.push(URL.createObjectURL(file));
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
