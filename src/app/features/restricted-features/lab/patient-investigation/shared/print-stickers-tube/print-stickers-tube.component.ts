import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
	selector: "app-print-stickers-tube",
	templateUrl: "./print-stickers-tube.component.html",
	styleUrls: ["./print-stickers-tube.component.scss"]
})
export class PrintStickersTubeComponent {
	selectedHeaderItem: any;
	public sanitizedPdfUrl: any;
	pdfUrl: string;
	isLoading = false;
	selectedPdfIndex = 0;
	selectedClassItem: any = null;
	specimenList: any[] = [];
	selectedSpecimenIndex = 0;

	constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

	ngOnInit() {
		this.specimenList = this.data.data;
		this.selectedSpecimenIndex = this.data.selectedSpecimenIndex || 0;
	}

	selectedSpecimen(index: number) {
		this.selectedSpecimenIndex = index;
	}

	// Centralized CSS styles for printing
	getPrintStyles(): string {
		return `
		* {
		    font-family: "IBM Plex Sans Thai", sans-serif;
			}

			.sticker-container {
		    display: flex;
		    flex-wrap: wrap;
		    justify-content: space-between;
		    height: 150px;
		    width: 300px;
		    background-color: #fff;
		    padding: 12px;
		    border-radius: 8px;
		    border: 1px solid rgba(104, 104, 104, 0.34);
			}

			.sticker-container .top {
		    display: flex;
		    justify-content: space-between;
		    width: 100%;
			}

			.sticker-container .top .patient-name {
		    font-size: 16px;
			}

			.sticker-container .bottom {
		    display: flex;
		    justify-content: space-between;
		    width: 100%;
			}

			.sticker-container .barcode-wrapper {
				display: flex;
				width: 100%;
				align-items: center;
				justify-content: center;
				margin: -6px 0;
			}

			.sticker-container .classification {
		    display: flex;
		    align-items: center;
		    justify-content: center;
		    width: 100%;
			}

			.text-bold {
		    font-weight: 600;
			}

			.pageBreak {
		    page-break-after: always;
			}`;
	}

	// Method for printing all specimens
	printAll(): void {
		const printableArea = document.getElementById("printable-area-all");
		if (!printableArea) {
			console.error("Printable area not found");
			return;
		}

		this.openPrintWindow(printableArea.innerHTML, "Print All");
	}

	// Method for printing the current selected specimen
	printArea(): void {
		const printableArea = document.getElementById("printable-area");
		if (!printableArea) {
			console.error("Printable area not found");
			return;
		}

		this.openPrintWindow(printableArea.innerHTML, "Print");
	}

	// Common method for opening the print window and injecting content
	private openPrintWindow(printContents: string, title: string): void {
		const popupWin = window.open("", "_blank", "top=0,left=0,height=100%,width=auto");

		if (!popupWin) {
			console.error("Failed to open the print window");
			return;
		}

		const htmlContent = `
      <html>
        <head>
          <title>${title}</title>
          <style>${this.getPrintStyles()}</style>
        </head>
        <body onload="window.print();window.close()">
          ${printContents}
        </body>
      </html>
    `;

		popupWin.document.open();
		popupWin.document.write(htmlContent);
		popupWin.document.close();
	}
}
