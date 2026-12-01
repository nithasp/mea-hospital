import { Component, NgZone, OnInit } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";

@Component({
	selector: "app-footer",
	templateUrl: "./footer.component.html",
	styleUrls: ["./footer.component.scss"]
})
export class FooterComponent implements OnInit {
	activeLanguage: string = "";
	translationLanguageEnum = TranslationLanguageEnum;

	constructor(private zone: NgZone, private translocoService: TranslocoService) {}

	ngOnInit() {
		const activeLang = this.translocoService.getActiveLang();
		this.setActiveLangText(activeLang as TranslationLanguageEnum);
	}

	setActiveLangText(lang: TranslationLanguageEnum) {
		this.activeLanguage = lang === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "Thai";
	}

	onLangChange(selectedLang: TranslationLanguageEnum) {
		this.translocoService.setActiveLang(selectedLang);
		this.setActiveLangText(selectedLang);
	}
}
