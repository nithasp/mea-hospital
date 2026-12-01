import { Component, EventEmitter, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguageEnum } from "@shared/enums/translation-language.enum";

import { KIOSK_ROUTES } from "../kiosk-main/kiosk-main.component";

@Component({
	selector: "app-not-found-patient",
	templateUrl: "./not-found-patient.component.html",
	styleUrls: ["./not-found-patient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class NotFoundPatientComponent extends BaseComponent {
	languageEnum = LanguageEnum;
	currentSelectedLang = LanguageEnum.ENGLISH;

	constructor() {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	@Output() updateRoute = new EventEmitter<unknown>();

	goPageMain() {
		this.updateRoute.emit(KIOSK_ROUTES.MAIN);
	}
}
