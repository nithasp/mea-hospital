import { Injectable } from "@angular/core";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { BehaviorSubject, Observable, filter } from "rxjs";
import { DateAdapter } from "@angular/material/core";

@Injectable({
	providedIn: "root"
})
export class LocaleService {
	private _systemLanguageBehaviorSubject$: BehaviorSubject<TranslationLanguageEnum | string> = new BehaviorSubject("");

	constructor(private _dateAdapter: DateAdapter<any>) {}

	get systemLanguage$(): Observable<string> {
		return this._systemLanguageBehaviorSubject$.asObservable().pipe(filter(res => res !== ""));
	}

	get systemLanguage(): TranslationLanguageEnum | string {
		return this._systemLanguageBehaviorSubject$.value;
	}

	setSystemLanguage(value: TranslationLanguageEnum | string, dateAdapter?: DateAdapter<any>) {
		setTimeout(() => {
			this._dateAdapter.setLocale(value);
			this._systemLanguageBehaviorSubject$.next(value);
		}, 0);
	}
}
