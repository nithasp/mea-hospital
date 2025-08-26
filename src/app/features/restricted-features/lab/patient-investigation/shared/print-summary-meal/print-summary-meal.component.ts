import { PdfViewerComponent } from "ng2-pdf-viewer";

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageEnum, LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";

@Component({
	selector: "app-print-summary-meal",
	templateUrl: "./print-summary-meal.component.html",
	styleUrls: ["./print-summary-meal.component.scss"]
})
export class PrintSummaryMealComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;
	selectedHeaderItem: any;
	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private wrapperService: NutritionMealWrapperService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	public sanitizedPdfUrl: any;
	pdfUrl: string;
	isLoading = false;
	selectedPdfIndex = 0;
	selectedClassItem: any = null;
	pageNo = 1;
	pageSize = DEFAULT_PAGE_SIZE;
	language: number; // English default
	languageEnum = LanguageEnum;
	currentSelectedLang = LanguageEnum.ENGLISH;
	department: any = []; // Department default
	arrLanguage: any = [];
	date = null;
	public totalPages: number = 1;
	public currentPage: number = 1;

	ngOnInit() {
		this.pageNo = this.data.pageNo;
		this.pageSize = this.data.pageSize;
		this.date = this.data.date;
		this.department = this.data.department;
		this.getEnumData();
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.arrLanguage = res;
					const englishLang = this.arrLanguage.find((lang: any) => lang.value === LanguageValueEnum.ENGLISH);
					this.language = englishLang ? englishLang.id : null;
					this.getPdf(this.language);
				}
			});
	}

	getPdf(language: number) {
		this.wrapperService
			.getPdfSummary({
				language: language,
				date: this.date,
				department: this.department,
				page_no: this.pageNo,
				page_size: this.pageSize
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const byteCharacters = atob(response.pdf);
					const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], { type: "application/pdf" });
					this.sanitizedPdfUrl = URL.createObjectURL(blob);
				}
			});
	}

	changeLanguage(language: string) {
		if (language === LanguageEnum.THAI) {
			const lang = this.arrLanguage.find((lang: any) => lang.value === LanguageValueEnum.THAI);
			this.language = lang ? lang.id : null;
			this.getPdf(this.language);
			this.currentSelectedLang = LanguageEnum.THAI;
		}

		if (language === LanguageEnum.ENGLISH) {
			const lang = this.arrLanguage.find((lang: any) => lang.value === LanguageValueEnum.ENGLISH);
			this.language = lang ? lang.id : null;
			this.getPdf(this.language);
			this.currentSelectedLang = LanguageEnum.ENGLISH;
		}
	}

	printPdf() {
		const pdfUrl = this.sanitizedPdfUrl;
		const pdfWindow = window.open(pdfUrl, "_blank");
		if (pdfWindow) {
			pdfWindow.onload = function () {
				pdfWindow.print();
				pdfWindow.onafterprint = function () {
					pdfWindow.close();
				};
			};
		}
	}

	getTotalPages() {
		if (this.pdfViewerComponent) {
			setTimeout(() => {
				this.totalPages = this.pdfViewerComponent.pdfViewer.pdfDocument?._pdfInfo?.numPages ?? 1;
			}, 500);
		}
	}

	nextPage(): void {
		if (this.currentPage < this.totalPages) {
			++this.currentPage;
		}
	}

	prevPage(): void {
		if (this.currentPage > 1) {
			--this.currentPage - 1;
		}
	}

	firstPage(): void {
		this.currentPage = 1;
	}

	lastPage(): void {
		this.currentPage = this.totalPages;
	}
}
