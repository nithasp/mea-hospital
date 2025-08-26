import { Observable, Subject, takeUntil } from "rxjs";

import { Component, Inject, OnDestroy, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguageEnum, LanguageValueEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";

interface Data {
	getData(data: any, lang: string): Observable<any>;

	getList(data: any): Observable<any[]>;

	pdfData: string;
	list: any[];
}

@Component({
	selector: "app-pdf-popup",
	templateUrl: "./pdf-popup.component.html",
	styleUrls: ["./pdf-popup.component.scss"]
})
export class PdfPopupComponent extends BaseComponent implements OnInit, OnDestroy {
	public sanitizedPdfUrl: any;
	public pdfUrl: string = "";
	public isLoading = false;
	public selectedPdfIndex = 0;

	public list: any[] = [];
	private language: LanguageValueEnum = LanguageValueEnum.THAI;
	private readonly onDestroy$ = new Subject<void>();

	constructor(@Inject(MAT_DIALOG_DATA) public data: Data, private sanitizer: DomSanitizer) {
		super();
	}

	ngOnInit(): void {
		this.loadPdfList();
	}

	private loadPdfList(): void {
		this.data
			.getList(this.data)
			.pipe(takeUntil(this.onDestroy$)) // Ensure subscription cleanup
			.subscribe(response => {
				this.list = response;
				if (this.list.length) {
					this.onClickPreviewList(this.list[0], 0);
				}
			});
	}

	public changeLanguage(language: LanguageValueEnum): void {
		this.language = language;
		this.onClickPreviewList(this.list[this.selectedPdfIndex], this.selectedPdfIndex); // Reload current PDF with new language
	}

	public onClickPreviewList(item: any, index: number): void {
		this.onDestroy$.next();
		this.selectedPdfIndex = index;
		this.loadPdfData(item);
	}

	private loadPdfData(item: any): void {
		this.isLoading = true;

		// Use switchMap to cancel any ongoing request when a new request starts
		this.data
			.getData(item, this.language)
			.pipe(
				takeUntil(this.onDestroy$) // Clean up on component destruction
			)
			.subscribe({
				next: pdfBase64 => {
					this.generatePdfPreview(pdfBase64);
					this.isLoading = false;
				},
				error: () => {
					this.isLoading = false; // Reset loading state on error
				}
			});
	}

	private generatePdfPreview(pdfBase64: string): void {
		const blob = this.convertBase64ToBlob(pdfBase64, "application/pdf");
		this.pdfUrl = URL.createObjectURL(blob);
		this.sanitizedPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`${this.pdfUrl}#navpanes=0&view=FitH`);
	}

	private convertBase64ToBlob(base64: string, contentType: string): Blob {
		const byteCharacters = atob(base64);
		const byteNumbers = Array.from(byteCharacters, char => char.charCodeAt(0));
		const byteArray = new Uint8Array(byteNumbers);
		return new Blob([byteArray], { type: contentType });
	}

	public printPdf(): void {
		const printWindow = window.open(this.pdfUrl, "_blank");
		if (printWindow) {
			printWindow.addEventListener("load", () => printWindow.print(), true);
		}
	}

	// Constants
	protected readonly translationLanguageEnum = TranslationLanguageEnum;
	protected readonly languageEnum = LanguageEnum;
}
