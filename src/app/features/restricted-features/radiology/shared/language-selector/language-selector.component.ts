import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { MatMenu, MatMenuTrigger } from "@angular/material/menu";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageEnum, LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-language-selector",
	standalone: true,
	imports: [ButtonComponent, IconComponent, IsEmptyPipe, MatMenu, MatMenuTrigger],
	templateUrl: "./language-selector.component.html",
	styleUrl: "./language-selector.component.scss"
})
export class LanguageSelectorComponent extends BaseComponent implements OnInit {
	@Output() languageChange: EventEmitter<LanguageValueEnum> = new EventEmitter<LanguageValueEnum>();

	public arrLanguage: any[] = [];
	public language: LanguageValueEnum = LanguageValueEnum.THAI;
	public currentSelectedLang: LanguageEnum = LanguageEnum.THAI;

	constructor(private sharedWrapperService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
		this.loadLanguages();
	}

	public changeLanguage(language: LanguageEnum): void {
		const langConfig = this.arrLanguage.find(lang => lang.value === this.getLanguageValueEnum(language));
		this.language = langConfig ? langConfig.id : null;
		this.currentSelectedLang = language;

		this.languageChange.emit(this.getLanguageValueEnum(language));
	}

	private getLanguageValueEnum(language: LanguageEnum): LanguageValueEnum {
		return language === LanguageEnum.THAI ? LanguageValueEnum.THAI : LanguageValueEnum.ENGLISH;
	}

	private loadLanguages(): void {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				this.arrLanguage = res;
			});
	}

	protected readonly languageEnum = LanguageEnum;
}
