import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageEnum, LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";

@Component({
	selector: "app-print-stickers-tube",
	templateUrl: "./print-sticker-meal.component.html",
	styleUrls: ["./print-sticker-meal.component.scss"]
})
export class PrintStickerMealComponent extends BaseComponent implements OnInit {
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
  isPdfLoading = false;
	selectedPdfIndex = 0;
	selectedClassItem: any = null;
	language: number;
	arrLanguage: any = [];
	id: number = 0;
	languageEnum = LanguageEnum;
	currentSelectedLang: string = LanguageEnum.ENGLISH;
	mealList: any = [];
	selectItemIndex = 0;
	sanitizedPdfUrls: any[] = [];
	public totalPages: number = 1;
	public currentPage: number = 1;

	ngOnInit() {
		this.mealList = this.data.data;
		this.selectItemIndex = this.data.selectItemIndex || 0;
		this.id = this.data.data[this.selectItemIndex].patient_order.order_item_id;
		this.getEnumData();
		this.totalPages = this.mealList.length;
	}

	generateFirst() {
		this.mealList.forEach((meal: any, index: any) => {
			const id = meal.patient_order.order_item_id;
			this.getPdf(id, this.language, index);
		});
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
					this.generateFirst();
				}
			});
	}

	generateAllPdfUrls() {
		this.mealList.forEach((meal: any, index: any) => {
			const id = meal.patient_order.order_item_id;
			if (this.currentSelectedLang === LanguageEnum.THAI) {
				const lang = this.arrLanguage.find((lang: any) => lang.value === LanguageValueEnum.THAI);
				this.language = lang ? lang.id : null;
				this.getPdf(id, this.language, index);
			}

			if (this.currentSelectedLang === LanguageEnum.ENGLISH) {
				const lang = this.arrLanguage.find((lang: any) => lang.value === LanguageValueEnum.ENGLISH);
				this.language = lang ? lang.id : null;
				this.getPdf(id, this.language, index);
			}
		});
	}

	getPdf(id: number, language: number, index: number) {
    this.isPdfLoading = true;
		this.wrapperService
			.getSticker({ id: id, language: language })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const byteCharacters = atob(response.pdf);
					const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], { type: "application/pdf" });
					const pdfUrl = URL.createObjectURL(blob);
					this.sanitizedPdfUrls[index] = pdfUrl;
          this.isPdfLoading = false;
				}
			});
	}

	selectItem(index: number) {
		this.selectItemIndex = index;
		const selectedMeal = this.mealList[index];
		const id = selectedMeal.patient_order.order_item_id;
		if (this.currentSelectedLang === LanguageEnum.THAI) {
			this.getPdf(id, 240, index);
		}

		if (this.currentSelectedLang === LanguageEnum.ENGLISH) {
			this.getPdf(id, 241, index);
		}
	}

	nextPage(): void {
		this.selectItem(this.selectItemIndex + 1);
	}

	prevPage(): void {
		this.selectItem(this.selectItemIndex - 1);
	}

	firstPage(): void {
		this.selectItem(0);
	}

	lastPage(): void {
		this.selectItem(this.totalPages - 1);
	}

	changeLanguage(language: string) {
		this.currentSelectedLang = language;
		this.generateAllPdfUrls();
	}

	printPdf() {
		const pdfUrl = this.sanitizedPdfUrls[this.selectItemIndex];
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

	printAllPdfs() {
		this.sanitizedPdfUrls.forEach(url => {
			const pdfWindow = window.open(url, "_blank");
			if (pdfWindow) {
				pdfWindow.onload = function () {
					pdfWindow.focus();
					pdfWindow.print();
					pdfWindow.onafterprint = function () {
						pdfWindow.close();
					};
				};
			}
		});
	}

	protected readonly CommonDatePipe = CommonDatePipe;
}
