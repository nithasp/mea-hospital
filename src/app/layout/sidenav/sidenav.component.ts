import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewEncapsulation } from "@angular/core";
import { matExpansionAnimations } from "@angular/material/expansion";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { SlideInOutAnimation } from "@shared/animations/animations";
import { BaseComponent } from "@shared/components/base/base.component";
import { HOSPITAL_LOGO } from "@shared/constants/hospital-information";
import {
	STORAGE_KEY_CURRENT_URL,
	STORAGE_KEY_FILTER,
	STORAGE_KEY_USER_PREFERENCES
} from "@shared/constants/storage-keys";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { removeLocalStorageItems, removeSessionStorageItem } from "@shared/functions/storage.functions";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { base64ToUrl } from "@shared/functions";
@Component({
	selector: "app-sidenav",
	templateUrl: "./sidenav.component.html",
	styleUrls: ["./sidenav.component.scss"],
	encapsulation: ViewEncapsulation.None,
	animations: [matExpansionAnimations.bodyExpansion, SlideInOutAnimation],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "layout" }]
})
export class SidenavComponent extends BaseComponent implements OnInit {
	userData: AppUserViewModel = {} as AppUserViewModel;
	hospitalLogo = HOSPITAL_LOGO;
	isLoggingOut = false;

	mainMenus: IMainMenu[] = [];

	constructor(
		private router: Router,
		private authenticationService: AuthenticationService,
		private companyWrapperService: CompanyWrapperService,
    private sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe(userData => {
			if (Object.keys(userData).length) {
				this.userData = userData;
				this.filterOperationalAreas();
			}
		});

		this.loadCompanyDetails();
	}

	loadCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails(true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: company => {
					if(!company?.logoPath) {
						this.hospitalLogo = HOSPITAL_LOGO;
						return;
					}

					try {
						const img = new Image();

						// Set the source of the image
						img.src = company.logoPath;

						img.onload = () => {
							this.hospitalLogo = company.logoPath;
						};

						// Handle image loading errors
						img.onerror = () => {
							this.hospitalLogo = HOSPITAL_LOGO;
						};

					} catch (error) {
						this.hospitalLogo = HOSPITAL_LOGO;
					}
				}
			});
	}

  generateImageUrl(url: string){
    this.sharedWrapperService.getCmsFile(url).pipe().subscribe({
      next: res => {
        const url = base64ToUrl(res as string);
        this.hospitalLogo = url || HOSPITAL_LOGO;
      }
    })
  }

	filterOperationalAreas() {
		this.mainMenus = this.authenticationService.getFilteredMenus(this.userData);
	}

	logout() {
		this.isLoggingOut = true;
		this.authenticationService
			.logoutUser()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoggingOut = false;
					this.authenticationService.flushTokenAndUserInfo();
					removeLocalStorageItems([STORAGE_KEY_CURRENT_URL, STORAGE_KEY_USER_PREFERENCES]);
					removeSessionStorageItem(STORAGE_KEY_FILTER);
					this.router.navigate(["/login"]).then(() => {
						this.translocoService.setActiveLang(TranslationLanguageEnum.ENGLISH);
					});
				})
			)
			.subscribe();
	}
}
