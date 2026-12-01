import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { Params, QueryParamsHandling } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { BulkImportProgressTextEnum, BulkImportProgressViewStateEnum } from "@shared/enums/bulk-import.enum";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BulkImportService } from "@shared/services/local-services/wrapper/bulk-import.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	selector: "app-bulk-import-modal",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ModalComponent,
		ButtonComponent,
		IconComponent,
		FileUploadComponent,
		LoaderContentComponent,
		FlagComponent,
		MatDialogModule,
		IsEmptyPipe
	],
	templateUrl: "./bulk-import-modal.component.html",
	styleUrls: ["./bulk-import-modal.component.scss"],
	providers: [BulkImportService, { provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BulkImportModalComponent extends BaseComponent {
	isReset = false;
	isDownloadingTemplate = false;
	isUploading = false;

	uploadedFile: any;

	progressStatus: string = BulkImportProgressTextEnum.DEFAULT;
	importViewState: number = BulkImportProgressViewStateEnum.DEFAULT;
	importError: { filePath: string; fileName: string } | null = null;

	bulkImportProgressViewStateEnum = BulkImportProgressViewStateEnum;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private bulkImportService: BulkImportService,
		private matDialogRef: MatDialogRef<BulkImportModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			type: SocketDomainEnum;
			queryParams: Params;
			queryParamsHandling: QueryParamsHandling;
			headerText: string;
			url: string;
		}
	) {
		super();
	}

	import() {
		if (!this.uploadedFile || !this.data.url) {
			return;
		}
		this.resetBulkUpload();
		this.isUploading = true;
		const formData = new FormData();
		formData.append("file", this.uploadedFile);
		this.bulkImportService
			.uploadFile(this.data.url, formData, true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) {
						this.utilityService.showSnackBarCloseLabel(
							this.translocoService.translate("Uploaded successfully", {}, "shared")
						);
						this.isUploading = false;
						this.matDialogRef.close(true);
					} else {
						this.importViewState = BulkImportProgressViewStateEnum.ERROR_VIEW;
						this.importError = {
							filePath: response,
							fileName: "bulk-import-file.xlsx"
						};
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
					this.isUploading = false;
					this.fileRemoved();
				}
			});
	}

	fileAdded(data: any) {
		this.uploadedFile = data.file;
	}

	fileRemoved() {
		this.uploadedFile = null;
		this.isReset = !this.isReset;
	}

	downloadTemplate() {
		this.isDownloadingTemplate = true;
		this.bulkImportService
			.downloadTemplate(this.data.type)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDownloadingTemplate = false))
			)
			.subscribe({
				next: value => {
					if (value) {
						const link = document.createElement("a") as HTMLAnchorElement;
						link.download = "template.xlsx";
						link.href = value;
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	resetBulkUpload(resetFileState = false) {
		this.isUploading = false;
		this.importError = null;
		this.importViewState = BulkImportProgressViewStateEnum.DEFAULT;
		this.progressStatus = BulkImportProgressTextEnum.DEFAULT;
		if (resetFileState) {
			this.uploadedFile = null;
			this.isReset = !this.isReset;
		}
	}
}
