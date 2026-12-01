import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { SharedModule } from "../../../patient-relations/core/shared/shared.module";
import { ButtonComponent } from "@ui/button/button.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TranslocoModule } from "@jsverse/transloco";

@Component({
	standalone: true,
	selector: "app-view-document-record",
	templateUrl: "./view-document-record.component.html",
	styleUrls: ["./view-document-record.component.scss"],
	imports: [CommonModule, SharedModule, TranslocoModule, ButtonComponent, LoaderContentComponent]
})
export class ViewDocumentRecordComponent implements OnInit {
	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private matDialogRef: MatDialogRef<ViewDocumentRecordComponent>
	) {}

	public sanitizedPdfUrl: any;
	pdfUrl: string;
	isLoading = false;
	public viewModalData: any = {
		record_id: "38621",
		record_name: "Record Name Lorem ipsummm",
		created_at: "2023-05-08 13:02",
		updated_by: "Dr. Yodman Supi",
		note: "A design system for enterprise-level products A design system for enterprise-level products A design system for enterprise-level products. "
	};

	ngOnInit() {
		this.PreviewPDFContent();
	}

	PreviewPDFContent() {
		this.isLoading = false;
	}

	printPdf() {
		const printWindow = window.open(this.pdfUrl);
		// Print the PDF (note: this might be blocked by popup blockers)
		if (printWindow) {
			printWindow.addEventListener(
				"load",
				function () {
					printWindow.print();
				},
				true
			);
		}
	}

	onClose() {
		this.matDialogRef.close();
	}
}
