/* eslint-disable prettier/prettier */
import { catchError } from "rxjs";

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
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Component({
	selector: "app-upload-image",
	templateUrl: "./upload-image.component.html",
	styleUrls: ["./upload-image.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class UploadImageComponent implements OnInit, OnChanges {
	@Input() uploadUrl!: string;
	@Input() ImagePath?: string;
	@Input() ID?: string;
	// @Output() imageUploaded = new EventEmitter<string>();
	@Output() imageUploaded = new EventEmitter<{ imagePath: string; imageId: string; sourcePath: string }>();
	@Output() uploadFileSizeError = new EventEmitter<string>();

	@ViewChild("fileInput") fileInput!: ElementRef;
	private apiKey = APP_SETTINGS.gateway_api_key;

	filePath: string | null = null;
	uploadedFilePath?: string;

	constructor(private http: BaseGatewayHttpService) {
	}

	ngOnInit(): void {
		// Perform any initialization logic here
		this.uploadedFilePath = this.ImagePath;
		// console.log('uploadedFilePath',this.uploadedFilePath)
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["ImagePath"]) {
			// console.log('ImagePath changed:', changes['ImagePath'].currentValue);
			this.uploadedFilePath = changes["ImagePath"].currentValue;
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

	onFileSelected(files: FileList): void {
		if (files && files.length > 0) {
			const file = files[0];

			//  file size validation
			if (file.size > 2000000) {
				// limit to 2MB
				console.error("File size is too large");
				this.uploadFileSizeError.emit("file size cannot be greater than 2 MB");
				return;
			}

			//  file type validation
			if (!file.type.startsWith("image/")) {
				console.error("Invalid file type");
				return;
			}

			this.previewFile(file);
			this.uploadFile(file);
		}
	}

	previewFile(file: File): void {
		const reader = new FileReader();
		reader.onload = event => {
			this.filePath = event.target?.result as string;
		};
		reader.readAsDataURL(file);
	}

	uploadFile(formData: File) {
		this.http
			.postFile<any>(this.uploadUrl, { file: formData })
			.pipe(
				catchError(error => {
					console.error("Error uploading file:", error);
					throw error;
				})
			)
			.subscribe(data => {
				const imagePath = data?.data?.url_path ?? data?.data?.image_url ?? null;
				const sourcePath = data?.data?.source_path ?? null;
				const imageId = data?.data?.id ?? null;
				this.imageUploaded.emit({ imagePath: imagePath, imageId: imageId, sourcePath });
			});
	}

	removeFile(): void {
		this.filePath = null;
		this.uploadedFilePath = undefined;
		// Emit both imagePath and imageId as null
		this.imageUploaded.emit({ imagePath: "", imageId: "null", sourcePath: "" });
	}
}
