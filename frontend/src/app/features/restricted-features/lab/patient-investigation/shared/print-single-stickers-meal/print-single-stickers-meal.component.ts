import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageEnum, LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";

@Component({
	selector: "app-print-single-stickers-meal",
	templateUrl: "./print-single-stickers-meal.component.html",
	styleUrls: ["./print-single-stickers-meal.component.scss"]
})
export class PrintSingleStickersMealComponent extends BaseComponent implements OnInit {
	selectedHeaderItem: any;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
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
	selectedSpecimenIndex = 0;
	language: number = 241; // English default
	arrLanguage: any = [];
	id: number = 0;
	languageEnum = LanguageEnum;
	currentSelectedLang = LanguageEnum.ENGLISH;

	ngOnInit() {
		this.selectedSpecimenIndex = 0;
		this.id = this.data.data.order_item_id;
		this.getEnumData();
		this.getPdf(this.language);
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
				}
			});
	}

	getPdf(language: number) {
		this.isPdfLoading = true;
		this.wrapperService
			.getSticker({ id: this.id, language: language })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const byteCharacters = atob(response.pdf);
					const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], { type: "application/pdf" });
					this.sanitizedPdfUrl = URL.createObjectURL(blob);
					this.isPdfLoading = false;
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

	selectedSpecimen(index: number) {
		this.selectedSpecimenIndex = index;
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
}
