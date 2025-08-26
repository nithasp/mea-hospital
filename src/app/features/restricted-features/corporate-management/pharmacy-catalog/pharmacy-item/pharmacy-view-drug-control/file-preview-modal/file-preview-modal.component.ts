import { saveAs } from "file-saver";
import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { BaseComponent } from "@shared/components/base/base.component";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { createImageSrc, openPrinter } from "@shared/functions/utility.functions";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-file-preview-modal",
	templateUrl: "./file-preview-modal.component.html",
	styleUrls: ["./file-preview-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class FilePreviewModalComponent extends BaseComponent implements OnInit {
	Documents: IAttachmentV2[] = [];
	imageSrc: any;

	constructor(
		private domSanitizer: DomSanitizer,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
		@Inject(MAT_DIALOG_DATA) public data: { id: string; file_name: string; type: string; fileInfo: any }
	) {
		super();
	}

	ngOnInit() {
		this.getDocumentApiCall().subscribe(res => {
			createImageSrc(res).then(src => {
				this.imageSrc = src;
			});
		});
	}

	getDocuments() {
		this.corpPharmacyCatalogService
			.getDocuments("application/image", `bucket/${this.data.id}`, this.data.file_name)
			.subscribe({
				next: res => {
					// openFileInNewTab(res);
				}
			});
	}

	downloadDocument() {
		this.getDocumentApiCall().subscribe({
			next: response => {
				saveAs(response);
			}
		});
	}

	getDocumentApiCall() {
		return this.corpPharmacyCatalogService
			.getDocuments(this.data.type, `bucket/${this.data.id}`, this.data.file_name)
			.pipe(this.pickFirstOrUntil());
	}

	onPrintDocument() {
		this.getDocumentApiCall().subscribe({
			next: response => {
				openPrinter(response);
			}
		});
	}

	get FileUploadTime() {
		return formatLocalDateTime(this.data.fileInfo.updated_at, "DD-MM-YYYY, hh:mm a");
	}
}
