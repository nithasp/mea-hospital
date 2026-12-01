export interface ILanguageTranslation {
	msoId: string;
	languageCode: string;

	[keys: string]: string;
}

export interface ITranslations {
	translations: Array<ILanguageTranslation>;
}
