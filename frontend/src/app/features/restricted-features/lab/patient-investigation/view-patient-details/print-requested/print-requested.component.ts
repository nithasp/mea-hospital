import { ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { BaseComponent } from "@shared/components/base/base.component";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";

interface InvestigationItem {
	id: string;
	investigationTitle: string;
}

@Component({
	selector: "app-print-requested",
	templateUrl: "./print-requested.component.html",
	styleUrls: ["./print-requested.component.scss"]
})
export class PrintRequestedComponent extends  BaseComponent  implements OnInit {
	ExaminationItem: any;
	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private labService: LabAllHttpService,
		private cdr: ChangeDetectorRef
	) {
    super()
  }

	public sanitizedPdfUrl: any;
	pdfUrl: string;
	isLoading = false;
	selectedPdfIndex = 0;

	ngOnInit() {
		this.labService.getLabPDFPrintByExamId(this.data.id).pipe(this.pickFirstOrUntil()).subscribe(response => {
			this.ExaminationItem = response.data;
			this.cdr.detectChanges();
			if (this.ExaminationItem && this.ExaminationItem.length > 0) {
				this.PreviewPDFContent(this.ExaminationItem[0].id);
			}
		});
	}

	PreviewPDFContent(id: any) {
		this.isLoading = true;
		this.labService.getLabPDFPrintByDetailId(this.data.id, id).pipe(this.pickFirstOrUntil()).subscribe({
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

	printAllPdf() {
		const allPdfBlobs: BlobPart[] | undefined = [];

		for (const [index, name] of this.data.investigationName.entries()) {
			this.labService.getPrintRequestPdf(this.data.itemId[index]).pipe(this.pickFirstOrUntil()).subscribe({
				next:response => {
					const pdfBase64 = response.data.pdf;
					const byteCharacters = atob(pdfBase64);
					const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], { type: "application/pdf" });
					allPdfBlobs.push(blob);

					if (allPdfBlobs.length === this.data.investigationName.length) {
						const combinedBlob = new Blob(allPdfBlobs, { type: "application/pdf" });
						const combinedPdfUrl = URL.createObjectURL(combinedBlob);
						this.printSinglePdf(combinedPdfUrl);
					}
				},
				error:error => {
					console.error("An error occurred while fetching PDF:", error);
				}
    });
		}
	}

	printSinglePdf(pdfUrl: string) {
		const printWindow = window.open(pdfUrl);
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
