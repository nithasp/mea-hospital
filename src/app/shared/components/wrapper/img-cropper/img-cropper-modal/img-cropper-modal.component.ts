import { finalize } from "rxjs/operators";
import { base64ToFile, ImageCroppedEvent, ImageTransform, LoadedImage, OutputFormat } from "ngx-image-cropper";

import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";

@Component({
	selector: "app-img-cropper-modal",
	templateUrl: "./img-cropper-modal.component.html",
	styleUrls: ["./img-cropper-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ImgCropperModalComponent {
	croppedImage: string | null | undefined = "";

	scale = 1;
	canvasRotation = 0;
	transform: ImageTransform = {};

	isUploading = false;

	constructor(
		private masterDataService: MasterDataService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<ImgCropperModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			uploadEndpoint: string;
			imageChangedEvent: any;
			aspectRatio: number;
			logoFormat: OutputFormat;
		}
	) {}

	imageCropped(event: ImageCroppedEvent) {
		this.croppedImage = event.base64;
	}

	imageLoaded(image: LoadedImage) {
		// show cropper
	}

	cropperReady() {
		// cropper ready
	}

	loadImageFailed() {
		// show message
	}

	onFinalizeImage() {
		this.isUploading = true;
		const formData = new FormData();
		formData.append("file", base64ToFile(this.croppedImage as string));
		this.masterDataService
			.uploadFile<IAttachment>(this.data.uploadEndpoint, formData)
			.pipe(finalize(() => (this.isUploading = false)))
			.subscribe({
				next: response => {
					if (response) {
						this.matDialogRef.close(response);
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	zoomOut() {
		this.scale -= 0.1;
		this.transform = { ...this.transform, scale: this.scale };
	}

	zoomIn() {
		this.scale += 0.1;
		this.transform = { ...this.transform, scale: this.scale };
	}

	resetImage() {
		this.scale = 1;
		this.canvasRotation = 0;
		this.transform = {};
	}
}
