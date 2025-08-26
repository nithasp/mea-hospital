import { TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { ILanguageTranslation, ITranslations } from "@shared/models/interfaces/base/ITranslation";
import { Person } from "@shared/models/view/person.view";
import { map } from "rxjs";

export function translateName(data: Person, activeLanguage?: string): string {
	if (!data) {
		return "";
	}

	if (activeLanguage === TranslationLanguageEnum.THAI && data.firstName_th) {
		const initial = getInitial(data, TranslationLanguageEnum.THAI);
		return getName(initial, data.firstName_th, data.lastName_th);
	}

	if (activeLanguage === TranslationLanguageEnum.ENGLISH && data.firstName) {
		const initial = getInitial(data, TranslationLanguageEnum.ENGLISH);
		return getName(initial, data.firstName, data.lastName);
	}

	if (data.isEnglishPrimaryLang) {
		const initial = getInitial(data, TranslationLanguageEnum.ENGLISH);
		return getName(initial, data.firstName, data.lastName);
	}

	if (data.firstName_th) {
		const initial = getInitial(data, TranslationLanguageEnum.THAI);
		return getName(initial, data.firstName_th, data.lastName_th);
	}

	if (data.firstName) {
		const initial = getInitial(data, TranslationLanguageEnum.ENGLISH);
		return getName(initial, data.firstName, data.lastName);
	}

	return "";
}

export function translateFullName(data: Person, activeLanguage?: string): string {
	if (!data) {
		return "";
	}

	if (activeLanguage === TranslationLanguageEnum.THAI && data.firstName_th) {
		const initial = getInitial(data, TranslationLanguageEnum.THAI);
		return getFullName(initial, data.firstName_th, data.middleName_th, data.lastName_th);
	}

	if (activeLanguage === TranslationLanguageEnum.ENGLISH && data.firstName) {
		const initial = getInitial(data, TranslationLanguageEnum.ENGLISH);
		return getFullName(initial, data.firstName, data.middleName, data.lastName);
	}

	if (data.isEnglishPrimaryLang) {
		const initial = getInitial(data, TranslationLanguageEnum.ENGLISH);
		return getFullName(initial, data.firstName, data.middleName, data.lastName);
	}

	if (data.firstName_th) {
		const initial = getInitial(data, TranslationLanguageEnum.THAI);
		return getFullName(initial, data.firstName_th, data.middleName_th, data.lastName_th);
	}

	if (data.firstName) {
		const initial = getInitial(data, TranslationLanguageEnum.ENGLISH);
		return getFullName(initial, data.firstName, data.middleName, data.lastName);
	}

	return "";
}

export function translateFirstLastName(data: Person, activeLanguage?: string): string {
	if (!data) {
		return "";
	}

	const thaiFirstLastName = getValue(data.firstName_th) + getValue(data.lastName_th, false);
	const englishFirstLastName = getValue(data.firstName) + getValue(data.lastName, false);

	if (activeLanguage === TranslationLanguageEnum.THAI && data.firstName_th) {
		return thaiFirstLastName;
	}

	if (activeLanguage === TranslationLanguageEnum.ENGLISH && data.firstName) {
		return englishFirstLastName;
	}

	if (data.isEnglishPrimaryLang) {
		return englishFirstLastName;
	}

	if (data.firstName_th) {
		return thaiFirstLastName;
	}

	if (data.firstName) {
		return englishFirstLastName;
	}

	return "";
}

export function getName(initial: string, firstName: string, lastName: string): string {
	return initial + " " + getValue(firstName, true) + getValue(lastName, false);
}

export function getFullName(
	initial: string | null,
	firstName: string,
	middleName: string | undefined,
	lastName: string
): string {
	return (
		(initial ? `${initial.trim()} ` : "") +
		getValue(firstName, true) +
		getValue(middleName, true) +
		getValue(lastName, false)
	);
}

function getInitial(data: Person, lang: string = TranslationLanguageEnum.ENGLISH): string {
	const initial = data.personTitle;

	if (!initial) {
		return "";
	}

	if (lang === TranslationLanguageEnum.ENGLISH && initial.label) {
		return getValue(initial.label);
	}

	if (lang === TranslationLanguageEnum.THAI && initial.thaiLabel) {
		return getValue(initial.thaiLabel);
	}

	if (data.isEnglishPrimaryLang) {
		return getValue(initial.label);
	}

	if (initial.thaiLabel) {
		return getValue(initial.thaiLabel);
	}

	if (initial.label) {
		return getValue(initial.label);
	}

	return "";
}

function getValue(value: string | undefined, appendSpace = false) {
	if (!value) {
		return "";
	}
	return appendSpace ? value + " " : value;
}

function getLanguageTranslations(data: ITranslations, language: TranslationLanguageEnum): ILanguageTranslation | null {
	return data?.translations?.find(t => t.languageCode === language) || null;
}

export function getThaiLanguageTranslations(data: ITranslations) {
	return getLanguageTranslations(data, TranslationLanguageEnum.THAI);
}

export function getTranslatedText(translocoService: TranslocoService, text: string, localText: string) {
	return translocoService.langChanges$.pipe(
		map(language => {
			switch (language as TranslationLanguageEnum) {
				case TranslationLanguageEnum.THAI: {
					return localText;
				}
				default: {
					return text;
				}
			}
		})
	);
}
