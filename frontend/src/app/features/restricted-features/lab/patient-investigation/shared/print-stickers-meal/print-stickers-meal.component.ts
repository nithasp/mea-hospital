import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
	selector: "app-print-stickers-meal",
	templateUrl: "./print-stickers-meal.component.html",
	styleUrls: ["./print-stickers-meal.component.scss"]
})
export class PrintStickersMealComponent {
	selectedHeaderItem: any;
	constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

	public sanitizedPdfUrl: any;
	pdfUrl: string;
	isLoading = false;
	selectedPdfIndex = 0;
	selectedClassItem: any = null;
	specimenList: any = ["aaa", "bbb"];
	selectedSpecimenIndex = 0;

	ngOnInit() {
		this.selectedSpecimenIndex = 0;
	}

	selectedSpecimen(index: number) {
		this.selectedSpecimenIndex = index;
	}

	getBarcodeImage() {
		const selected = this.specimenList[this.selectedSpecimenIndex];
		return selected.order_no + selected.specimen_id;
	}

	// TODO: need to refactor print wrapper in areas
	printAll() {
		let printContents = document.getElementById("printable-area-all")?.innerHTML;
		let popupWin = window.open("", "_blank", "top=0,left=0,height=100%,width=auto");
		if (!popupWin) {
			console.error("Failed to open the print window");
			return;
		}

		let htmlContent = `
		<html><head><title>Print All</title></head><body>${printContents}</body></html>`;

		popupWin.document.open();
		popupWin.document.write(htmlContent);
		popupWin.document.close();

		popupWin.onload = function () {
			popupWin?.print();
			popupWin?.close();
		};
	}

	printArea() {
		let printContents = document.getElementById("printable-area")?.innerHTML;
		let popupWin = window.open("", "_blank", "top=0,left=0,height=100%,width=auto");
		popupWin?.document.open();
		popupWin?.document.write(`
    <html>
      <head>
        <title>Print</title>
        <style>
        </style>
      </head>
      <body onload="window.print();window.close()">${printContents}</body>
    </html>`);
		popupWin?.document.close();
	}
}
