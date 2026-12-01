import { switchMap } from "rxjs";

import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { DateAdapter } from "@angular/material/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguageEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { LocaleService } from "@shared/services/global-services/base/locale.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";

export const KIOSK_ROUTES = {
	MAIN: "main",
	GUILD_SLIP: "guild_slip",
	INFORMATION: "information",
	NOT_FOUND: "not-found"
};

@Component({
	selector: "app-kiosk-main",
	templateUrl: "./kiosk-main.component.html",
	styleUrls: ["./kiosk-main.component.scss"],
	providers: [
		{
			provide: TRANSLOCO_SCOPE,
			useValue: "kiosk"
		}
	]
})
export class KioskMainComponent extends BaseComponent implements OnInit {
	constructor(
		private translocoService: TranslocoService,
		private changeDetectorRef: ChangeDetectorRef,
		private appUserWrapperService: AppUserWrapperService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private _localeService: LocaleService,
		private _adapter: DateAdapter<any>
	) {
		super();
	}

	ngOnInit(): void {
		// when there is no mouse movement in 15 seconds, redirect to another page
		this.movementDetection();
	}

	routes = KIOSK_ROUTES;
	currentRoute = KIOSK_ROUTES.MAIN;

	updateRoute($event: any) {
		this.currentRoute = $event;
	}

	private movementDetection() {
		let timer: any;
		window.addEventListener("mousemove", () => {
			clearTimeout(timer);
			timer = setTimeout(() => {
				this.updateRoute(KIOSK_ROUTES.MAIN);
			}, 1000 * 30);
		});
	}

	onLangChange(selectedLang: TranslationLanguageEnum) {
		if (this.translocoService.getActiveLang() === selectedLang) {
			return;
		}
		this.authenticationService.currentUser$
			.pipe(switchMap(user => this.appUserWrapperService.setUserLanguage(user.idUlid, selectedLang)))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Language updated successfully", {}, "shared")
					);
					this.translocoService.setActiveLang(selectedLang);
					this.changeDetectorRef.detectChanges();
					this._localeService.setSystemLanguage(selectedLang, this._adapter);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	get activeLanguage() {
		const lang = this.translocoService.getActiveLang();
		if (lang === TranslationLanguageEnum.ENGLISH) return LanguageEnum.ENGLISH;
		return LanguageEnum.THAI;
	}

	TranslationLanguageEnum = TranslationLanguageEnum;
}
