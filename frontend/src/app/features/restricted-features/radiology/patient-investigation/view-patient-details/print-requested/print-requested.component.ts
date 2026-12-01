import { ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { BaseComponent } from "@shared/components/base/base.component";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";

@Component({
	selector: "app-print-requested",
	templateUrl: "./print-requested.component.html",
	styleUrls: ["./print-requested.component.scss"]
})
export class PrintRequestedComponent extends BaseComponent implements OnInit {
	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private radiologyService: RadiologyAllHttpService,
		private cdr: ChangeDetectorRef
	) {
    super()
  }

	public sanitizedPdfUrl: any;
	pdfUrl: string;
	isLoading = false;
	ExaminationItem: any;
	selectedPdfIndex = 0;

	ngOnInit() {
		this.radiologyService.getRadiologyPDFPrintByExamId(this.data.id).pipe(this.pickFirstOrUntil()).subscribe(response => {
			this.ExaminationItem = response.data;
			this.cdr.detectChanges();
			if (this.ExaminationItem && this.ExaminationItem.length > 0) {
				this.PreviewPDFContent(this.ExaminationItem[0].id);
			}
		});
	}

	PreviewPDFContent(id: any) {
		this.isLoading = true;
		this.radiologyService.getRadiologyPDFPrintByDetailId(this.data.id, id).pipe(this.pickFirstOrUntil()).subscribe({
			next:response => {
				this.isLoading = false;
				const pdfBase64 = response.data.pdf;
				const byteCharacters = atob(pdfBase64);
				const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
				const byteArray = new Uint8Array(byteNumbers);
				const blob = new Blob([byteArray], { type: "application/pdf" });
				this.pdfUrl = URL.createObjectURL(blob);
				this.sanitizedPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl + "#navpanes=0&#view=FitH");
			},
			error:error => {
				console.error("An error occurred while fetching PDF:", error);
				this.isLoading = false;
			}
  });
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
}
