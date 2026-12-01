import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { LabBloodReservedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-reserved-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { finalize } from "rxjs";

@Component({
	standalone: true,
	selector: "app-printer-menu-model",
	templateUrl: "./printer-menu-model.component.html",
	styleUrls: ["./printer-menu-model.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, LoaderContentComponent, ModalComponent]
})
export class PrinterMenuModelComponent extends BaseComponent implements OnInit {
	public sanitizedPdfUrl: SafeResourceUrl;
	public pdfUrl: string;
	public isLoading = false;
	public selectedPdfIndex: number;

	constructor(
		private matDialogRef: MatDialogRef<PrinterMenuModelComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private utilityService: UtilityService,
		private labBloodReservedWrapperService: LabBloodReservedWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.selectedPdfIndex = this.data.printMenus?.[0]?.id;
		this.previewSelectedPDF();
	}

	public previewSelectedPDF() {
		this.isLoading = true;

		this.labBloodReservedWrapperService
			.getReserveBloodReport(this.selectedPdfIndex)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (!response.data?.pdf) return;
					const pdfBase64 = response.data.pdf;
					const byteCharacters = atob(pdfBase64);
					const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], { type: "application/pdf" });
					this.pdfUrl = URL.createObjectURL(blob);
					this.sanitizedPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl + "#navpanes=0&#view=FitH");
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public printAllPdf() {
		const allPdfBlobs: BlobPart[] | undefined = [];

		for (const eachMenu of this.data.printMenus) {
			this.isLoading = true;

			this.labBloodReservedWrapperService
				.getReserveBloodReport(eachMenu.id)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						if (!response.data?.pdf) return;
						const pdfBase64 = response.data.pdf;
						const byteCharacters = atob(pdfBase64);
						const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
						const byteArray = new Uint8Array(byteNumbers);
						const blob = new Blob([byteArray], { type: "application/pdf" });
						allPdfBlobs.push(blob);

						if (allPdfBlobs.length === this.data.printMenus.length) {
							const combinedBlob = new Blob(allPdfBlobs, { type: "application/pdf" });
							const combinedPdfUrl = URL.createObjectURL(combinedBlob);
							this.printPdf(combinedPdfUrl);
						}
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	public printPdf(pdfUrl: string = this.pdfUrl) {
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

	public onClose() {
		this.matDialogRef.close();
	}
}
