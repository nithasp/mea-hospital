import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";

import { PrintLabXrayService } from "../print-lab-xray.service";

@Component({
	selector: "app-print-lab-xray-popup",
	templateUrl: "./print-lab-xray-popup.component.html",
	styleUrls: ["./print-lab-xray-popup.component.scss"]
})
export class PrintLabXrayPopupComponent implements OnInit {
	public sanitizedPdfUrl: any;
	isLoading = false;
	selectedPdfIndex = 0;
	list: any[] = [];

	constructor(@Inject(MAT_DIALOG_DATA) public data: any, private pdfService: PrintLabXrayService) {}

	ngOnInit() {
		this.fetchList();
	}

	fetchList() {
		this.data.getList(this.data).subscribe((response: any) => {
			this.list = response;
			this.previewPdf(this.list[0], 0);
		});
	}

	previewPdf(item: any, index: number) {
		this.isLoading = true;
		this.selectedPdfIndex = index;
		this.data.getData(item).subscribe((pdfBase64: string) => {
			this.sanitizedPdfUrl = this.pdfService.convertBase64ToBlobUrl(pdfBase64);
			this.isLoading = false;
		});
	}

	printPdf() {
		const printWindow = window.open(this.sanitizedPdfUrl, "_blank");
		printWindow!.onload = () => printWindow!.print();
	}
}
