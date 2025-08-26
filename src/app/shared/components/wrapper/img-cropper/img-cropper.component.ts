import { OutputFormat } from "ngx-image-cropper";

import { Component, Input } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ImgCropperModalComponent } from "@shared/components/wrapper/img-cropper/img-cropper-modal/img-cropper-modal.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { UploadDocumentEnum, UploadImageEnum } from "@shared/enums/upload-file.enum";
import { checkImageValidation } from "@shared/functions/form.functions";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-img-cropper",
	templateUrl: "./img-cropper.component.html",
	styleUrls: ["./img-cropper.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ImgCropperComponent extends BaseComponent {
	@Input() control: FormControl = new FormControl<any>(null);
	@Input() imagePath: string | null;
	@Input() uploadEndpoint: UploadImageEnum | UploadDocumentEnum;
	@Input() modalTitle = "";
	@Input() hasWriteAccess = true;
	@Input() aspectRatio = 13 / 5;
	@Input() logoFormat: OutputFormat = "png";
	@Input() elementId: string;

	imageChangedEvent: any;

	constructor(
		private dialog: MatDialog,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	openDialog(event: any) {
		if ((event.target as HTMLInputElement)?.files?.length) {
			const uploadedFile = (event.target as HTMLInputElement).files;
			const errors = checkImageValidation(uploadedFile);
			if (errors) {
				this.utilityService.showSnackBarCloseLabel(this.translocoService.translate(errors), "error");
				return;
			}
		}
		this.imageChangedEvent = event;
		const matDialogRef = this.dialog.open(ImgCropperModalComponent, {
			width: MODAL_WIDTH_SM,
			data: {
				uploadEndpoint: this.uploadEndpoint,
				imageChangedEvent: this.imageChangedEvent,
				aspectRatio: this.aspectRatio,
				logoFormat: this.logoFormat
			}
		});
		matDialogRef.afterClosed().subscribe((result: IAttachment) => {
			if (result) {
				this.control.setValue(result.idUlid);
				this.imagePath = result.path;
			}
			(event.target as HTMLInputElement).value = "";
		});
	}

	removeImagePreview() {
		this.imagePath = null;
		this.control.setValue(null);
	}

	onFileDropped(fileList: FileList) {
		if (fileList) {
			this.openDialog({ target: { files: fileList } });
		}
	}

	handleFileClick(fileInput: HTMLInputElement) {
		fileInput.value = "";
		fileInput.click();
	}
}
