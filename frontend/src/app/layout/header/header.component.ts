import { switchMap, tap } from "rxjs";

import { ChangeDetectorRef, Component, Input, NgZone, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { LocaleService } from "@shared/services/global-services/base/locale.service";
import { DateAdapter } from "@angular/material/core";

@Component({
	selector: "app-header",
	templateUrl: "./header.component.html",
	styleUrls: ["./header.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "layout" }]
})
export class HeaderComponent extends BaseComponent implements OnInit {
	@Input() classGridSize = "grid-cols-[1fr_auto_1fr]";
	@Input() isDetailHeader: boolean = false;
	@Input() list: string = "";

	activeLanguage: string = "";
	translationLanguageEnum = TranslationLanguageEnum;

	isUpdatingLanguage = false;

	currentUserId: string;
	userAnnouncementCount: number = 0;

	constructor(
		private translocoService: TranslocoService,
		private changeDetectorRef: ChangeDetectorRef,
		private appUserWrapperService: AppUserWrapperService,
		private authenticationService: AuthenticationService,
		private generalAdminWrapperService: GeneralAdminWrapperService,
		private utilityService: UtilityService,
		private _localeService: LocaleService,
		private _adapter: DateAdapter<any>
	) {
		super();
	}

	ngOnInit() {
		const activeLang = this.translocoService.getActiveLang();
		this._localeService.setSystemLanguage(activeLang, this._adapter);
		this.getAnnouncementCount();
		this._subscribeLanguageChanges();

		this.generalAdminWrapperService.userAnnouncementCount$.pipe(this.pickUntil()).subscribe(() => {
			this.getAnnouncementCount();
		});
	}

	setActiveLangText(lang: TranslationLanguageEnum) {
		this.activeLanguage = lang === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "Thai";
	}

	onLangChange(event: MouseEvent, selectedLang: TranslationLanguageEnum) {
		if (this.translocoService.getActiveLang() === selectedLang) {
			return;
		}
		event.preventDefault();
		this.authenticationService.currentUser$
			.pipe(switchMap(user => this.appUserWrapperService.setUserLanguage(user.idUlid, selectedLang)))
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isUpdatingLanguage = true),
					finalize: () => (this.isUpdatingLanguage = false)
				})
			)
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Language updated successfully", {}, "shared")
					);
					this.translocoService.setActiveLang(selectedLang);
					// this.setActiveLangText(selectedLang);
					this.changeDetectorRef.detectChanges();
					this._localeService.setSystemLanguage(selectedLang, this._adapter);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getAnnouncementCount() {
		const pageConfig: ICommonFilters = {
			q: {
				filters: {
					isAcknowledge: false
				}
			}
		};
		this.authenticationService.currentUser$
			.pipe(this.pickFirstOrUntil())
			.pipe(switchMap(user => this.generalAdminWrapperService.getUserAnnouncementCount(user.idUlid, pageConfig)))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.userAnnouncementCount = response;
				}
			});
	}

	private _subscribeLanguageChanges(): void {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => {
				this.setActiveLangText(lang as any);
			}
		});
	}
}
