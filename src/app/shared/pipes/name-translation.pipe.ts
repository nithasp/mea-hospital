import { Subscription } from "rxjs";
import { take } from "rxjs/operators";

import { ChangeDetectorRef, Inject, OnDestroy, Optional, Pipe, PipeTransform } from "@angular/core";
import { TRANSLOCO_LANG, TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { translateFirstLastName, translateFullName, translateName } from "@shared/functions/translation.functions";
import { NameDisplayType } from "@shared/models/computed-types/types";
import { Person } from "@shared/models/view/person.view";

@Pipe({
	name: "nameTranslation",
	pure: false,
	standalone: true
})
export class NameTranslationPipe implements PipeTransform, OnDestroy {
	private subscription: Subscription | null = null;
	private lastValue: string | null = "";
	private lastKey!: string | null;
	private listenToLangChange: boolean;

	constructor(
		private translocoService: TranslocoService,
		@Optional()
		@Inject(TRANSLOCO_SCOPE)
		@Optional()
		@Inject(TRANSLOCO_LANG)
		private providerLang: string,
		private cdr: ChangeDetectorRef
	) {
		this.listenToLangChange = this.shouldListenToLangChanges(this.translocoService, this.providerLang);
	}

	transform(key?: Person, display?: NameDisplayType, forceChange = false): string | null {
		if (!key) {
			return "-";
		}

		const keyName = key.idUlid;
		if (!forceChange) {
			if (keyName === this.lastKey) {
				return this.lastValue;
			}
		}

		this.lastKey = keyName;
		this.unsubscribe();

		this.subscription = this.translocoService.langChanges$
			.pipe(this.listenOrNotOperator(this.listenToLangChange))
			.subscribe({
				next: activeLang => {
					this.updateValue(key, activeLang as string, display);
				}
			});

		return this.lastValue;
	}

	ngOnDestroy() {
		this.unsubscribe();
	}

	private unsubscribe() {
		if (this.subscription) {
			this.subscription.unsubscribe();
		}
	}

	private updateValue(key: Person, activeLang: string, display?: NameDisplayType) {
		this.lastValue = this.resolveValue(key, activeLang, display);
		this.cdr.markForCheck();
	}

	private resolveValue(value: Person, activeLanguage: string, display?: NameDisplayType): string | null {
		if (!activeLanguage || !value) {
			return null;
		}
		return this.getName(value, activeLanguage, display);
	}

	private getName(value: Person, activeLanguage: string, display?: NameDisplayType) {
		if (display === "imageInitials") {
			const name = translateFirstLastName(value, activeLanguage);
			const splittedValue = name.split(" ");
			const firstName = splittedValue[0] || "";
			const lastName = splittedValue.length > 1 ? splittedValue[1] : "";
			return firstName.substr(0, 1) + lastName.substr(0, 1);
		} else if (display === "fullNameWithInitialsEn") {
			return translateFullName(value, TranslationLanguageEnum.ENGLISH);
		} else if (display === "fullNameWithInitialsTh") {
			return translateFullName(value, TranslationLanguageEnum.THAI);
		} else {
			return translateName(value, activeLanguage);
		}
	}

	private listenOrNotOperator(listenToLangChange: boolean) {
		return listenToLangChange ? (source: any) => source : take(1);
	}

	private getPipeValue(str: string | undefined, value: string, char = "|"): [boolean | undefined, string] {
		if (typeof str === "string") {
			const splitted = str.split(char);
			const lastItem = splitted.pop();
			return lastItem === value ? [true, splitted.toString()] : [false, lastItem as string];
		}

		return [false, ""];
	}

	private shouldListenToLangChanges(service: TranslocoService, lang: string) {
		const [hasStatic] = this.getPipeValue(lang, "static");
		if (hasStatic === false) {
			// If we didn't get 'lang|static' check if it's set in the global level
			return service.config.reRenderOnLangChange as boolean;
		}

		// We have 'lang|static' so don't listen to lang changes
		return false;
	}
}
