import { HttpClient } from "@angular/common/http";
import { Injectable, NgModule } from "@angular/core";
import {
	HashMap,
	provideTransloco,
	Translation,
	TRANSLOCO_MISSING_HANDLER,
	TranslocoLoader,
	TranslocoMissingHandler,
	TranslocoMissingHandlerData,
	TranslocoModule
} from "@jsverse/transloco";

@Injectable()
export class TranslocoHttpLoader implements TranslocoLoader {
	constructor(private http: HttpClient) {}

	getTranslation(lang: string) {
		return this.http.get<Translation>(`/assets/i18n/${lang}.json`);
	}
}

@Injectable()
export class TranslocoMissingKeyHandler implements TranslocoMissingHandler {
	handle(key: string, data: TranslocoMissingHandlerData, params?: HashMap): any {
		const firstDot = key.indexOf(".");
		if (firstDot) {
			const updatedKey = key.substr(firstDot + 1);
			return updatedKey || key;
		}
		return key;
	}
}

@NgModule({
	exports: [TranslocoModule],
	providers: [
		provideTransloco({
			config: {
				availableLangs: ["en", "th"],
				defaultLang: "en",
				fallbackLang: "en",
				// Remove this option if your application doesn't support changing language in runtime.
				reRenderOnLangChange: true,
				prodMode: false
			},
			loader: TranslocoHttpLoader
		}),
		{
			provide: TRANSLOCO_MISSING_HANDLER,
			useClass: TranslocoMissingKeyHandler
		}
	]
})
export class TranslocoRootModule {}
