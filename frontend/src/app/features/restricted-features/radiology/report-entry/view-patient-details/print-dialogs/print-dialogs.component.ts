import { ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { BaseComponent } from "@shared/components/base/base.component";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";

@Component({
	selector: "app-print-dialogs",
	templateUrl: "./print-dialogs.component.html",
	styleUrls: ["./print-dialogs.component.scss"]
})
export class PrintDialogsComponent  extends BaseComponent implements OnInit {
	public sanitizedPdfUrl: any;
	isLoading = false;
	pdfUrl: string;
	ExaminationItem: any;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any, // checks type later
		private sanitizer: DomSanitizer,
		private labServices: LabAllHttpService,
		private radioServices: RadiologyAllHttpService,
		private cdr: ChangeDetectorRef
	) {
    super()
  }
	selectedPdfIndex: any;
	itemList: any = [];
	ngOnInit(): void {
		if (this.data.type == "'Radiology'") {
			this.radioServices.getRadiologyPDFPrintByExamId(this.data.eximId).pipe(this.pickFirstOrUntil()).subscribe(response => {
				this.ExaminationItem = response.data;
				this.cdr.detectChanges();
				if (this.ExaminationItem && this.ExaminationItem.length > 0) {
					this.PreviewPDFContent(this.ExaminationItem[0].id, 0);
				}
			});
		} else {
			this.labServices.getLabReportPDFPrintByExamId(this.data.eximId).pipe(this.pickFirstOrUntil()).subscribe(response => {
				this.ExaminationItem = response.data;
				this.cdr.detectChanges();
				if (this.ExaminationItem && this.ExaminationItem.length > 0) {
					this.PreviewPDFContent(this.ExaminationItem[0].id, 0);
				}
			});
		}
	}

	PreviewPDFContent(id: any, index: any) {
		this.isLoading = true;
		this.selectedPdfIndex = index;
		if (this.data.type == "'Radiology'") {
			this.radioServices.getRadiologyPDFPrintByDetailId(this.data.eximId, id).pipe(this.pickFirstOrUntil()).subscribe({
				next:response => {
					this.isLoading = false;
					console.log("response", response);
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
		} else {
			// alert("yy");
			this.labServices.getLabReportPDFPrintByDetailId(this.data.eximId, id).pipe(this.pickFirstOrUntil()).subscribe({
				next:response => {
					this.isLoading = false;
					console.log("response", response);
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
	}

	print(): void {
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
}
