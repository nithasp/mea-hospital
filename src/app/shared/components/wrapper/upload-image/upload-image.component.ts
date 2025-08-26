/* eslint-disable prettier/prettier */
import { catchError } from "rxjs";

import { CommonModule } from "@angular/common";
import {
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
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

export interface ImageMutiList {
	id: number;
	imagePath: string;
	imageId: number;
	errorMessage: string;
}
@Component({
	selector: "app-upload-image",
	standalone: true,
	templateUrl: "./upload-image.component.html",
	styleUrls: ["./upload-image.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }],
	imports: [CommonModule, IconComponent, TranslocoModule, TextBadgeComponent]
})
export class UploadImageComponent implements OnInit, OnChanges {
	@Input() uploadUrl!: string;
	@Input() ImagePath?: string;
	@Input() ID?: string;
	@Input() imageValueList?: ImageMutiList[];
	@Input() isViewMode: boolean = false;
	@Input() isSingleUploadImage: boolean = false;
	// @Output() imageUploaded = new EventEmitter<string>();
	@Output() imageUploaded = new EventEmitter<ImageMutiList[]>();

	@ViewChild("fileInput") fileInput!: ElementRef;
	private apiKey = APP_SETTINGS.gateway_api_key;

	filePath: string | null = null;
	previewImageList: ImageMutiList[] = this.imageValueList ? this.imageValueList : [];
	dataImageUploadedList: ImageMutiList[] = [];
	uploadedFilePath?: string;

	constructor(private http: BaseGatewayHttpService, private utilityService: UtilityService) {}

	ngOnInit(): void {
		// Perform any initialization logic here
		this.uploadedFilePath = this.ImagePath;
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["ImagePath"]) {
			this.uploadedFilePath = changes["ImagePath"].currentValue;
		}
		if (changes["imageValueList"]) {
			this.previewImageList = changes["imageValueList"].currentValue;
		}
	}

	onDrop(event: DragEvent): void {
		event.preventDefault();
		const files = event.dataTransfer?.files;
		if (files) {
			this.onFileSelected(files);
		}
	}

	onDragOver(event: DragEvent): void {
		event.preventDefault();
	}

	onDragEnter(event: DragEvent): void {
		event.preventDefault();
	}

	onDragLeave(event: DragEvent): void {
		event.preventDefault();
	}

	onInputFileSelected(event: Event): void {
		const element = event.target as HTMLInputElement;
		const files = element.files;
		if (files) {
			this.onFileSelected(files);
		}
	}

	isCheckErrorImage(errorlist: string[]) {
		let error = false;
		if (errorlist.length > 0) {
			for (let index = 0; index < errorlist.length; index++) {
				const element = errorlist[index];
				if (element.length > 0) {
					error = true;
					break;
				}
			}
		}
		return error;
	}

	onFileSelected(files: FileList): void {
		if (files && files.length > 0) {
			let errorMessage: string = "";
			let errorList: string[] = [];
			for (let index = 0; index < files.length; index++) {
				const file = files[index];
				//  file size validation
				if (file.size > 2000000) {
					// limit to 2MB
					errorMessage = "File size is too large";
					console.error("File size is too large");
					// return;
				} else if (!file.type.startsWith("image/")) {
					//  file type validation
					errorMessage = "Invalid file type";
					console.error("Invalid file type");
					// return;
				} else {
					errorMessage = "";
				}
				this.previewFile(file, errorMessage);
				errorList.push(errorMessage);
			}
			if (errorMessage.length <= 0) {
				this.uploadFile(files);
				// this.uploadFileMock()
			}
		}
	}

	previewFile(file: File, errorMessage: string) {
		const reader = new FileReader();
		reader.readAsDataURL(file);
		reader.onload = event => {
			const pathString = event.target?.result as string;
			if (!this.isSingleUploadImage) {
				this.previewImageList.push({ imagePath: pathString, errorMessage, imageId: 0, id: 0 });
			}
		};
	}

	uploadFile(formData: FileList) {
		let payload = [];

		for (let index = 0; index < formData.length; index++) {
			const file = formData[index];
			if (!(file.size > 2000000 || !file.type.startsWith("image/"))) {
				payload.push({ import: file });
			}
		}

		if (this.isSingleUploadImage) {
			payload = payload.slice(0, 1);
		}

		this.http
			.postMutiFile<any>(this.uploadUrl, payload)
			.pipe(
				catchError(error => {
					console.error("Error uploading file:", error);
					throw error;
				})
			)
			.subscribe({
				next: response => {
					const newPreviewImageList = this.previewImageList
						.filter(e => e.id !== 0)
						.map(i => {
							return i;
						});

					let dataImageUploadedList = response.data.items.map((data: any) => ({
						imagePath: data.filepath,
						imageId: data.id,
						errorMessage: ""
					}));

					if (!this.isSingleUploadImage) {
						dataImageUploadedList = [...dataImageUploadedList, ...newPreviewImageList];
					}

					this.imageUploaded.emit(dataImageUploadedList);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			})
	}

	removeFile(index: number): void {
		this.previewImageList.splice(index, 1);
		this.imageUploaded.emit(this.previewImageList);
	}
}
