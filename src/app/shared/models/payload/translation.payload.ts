import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";

export class TranslationPayload {
	languageCode: TranslationLanguageEnum;

	[keys: string]: string;
}
