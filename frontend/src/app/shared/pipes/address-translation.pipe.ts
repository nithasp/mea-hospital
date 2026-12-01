import { Subscription } from "rxjs";
import { take } from "rxjs/operators";

import { ChangeDetectorRef, Inject, OnDestroy, Optional, Pipe, PipeTransform } from "@angular/core";
import { TRANSLOCO_LANG, TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getAddress } from "@shared/functions/form.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { AddressViewModel } from "@shared/models/view/address.view";

@Pipe({
	name: "addressTranslation",
	pure: false,
	standalone: true
})
export class AddressTranslationPipe implements PipeTransform, OnDestroy {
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

	transform(key?: AddressViewModel | AddressFormModel): string | null {
		if (!key) {
			return "-";
		}

		const keyName = key.id;
		if (keyName === this.lastKey) {
			return this.lastValue;
		}

		this.lastKey = keyName;
		this.unsubscribe();

		this.subscription = this.translocoService.langChanges$
			.pipe(this.listenOrNotOperator(this.listenToLangChange))
			.subscribe({
				next: activeLang => {
					this.updateValue(key, activeLang as string);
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

	private updateValue(key: AddressViewModel | AddressFormModel, activeLang: string) {
		this.lastValue = this.resolveValue(key, activeLang);
		this.cdr.markForCheck();
	}

	private resolveValue(value: AddressViewModel | AddressFormModel, activeLanguage: string): string | null {
		if (!activeLanguage || !value) {
			return null;
		}
		return this.getAddress(value, activeLanguage);
	}

	private getAddress(value: AddressViewModel | AddressFormModel, activeLanguage: string) {
		let country = value.countryValue;
		let province = value.provinceValue;
		let district = value.districtValue;
		let subDistrict = value.subDistrictValue;
		if (activeLanguage === TranslationLanguageEnum.THAI) {
			country = value.countryThaiValue;
			province = value.provinceThaiValue;
			district = value.districtThaiValue;
			subDistrict = value.subDistrictThaiValue;
		}
		return getAddress(
			value.addressLine1,
			value.addressLine2,
			value.addressLine3,
			subDistrict,
			district,
			province,
			country,
			value.postalCodeValue
		);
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
