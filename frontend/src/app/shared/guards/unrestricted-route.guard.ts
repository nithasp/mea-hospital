import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENU_ROUTES } from "@shared/constants/menu-routes";
import { STORAGE_KEY_CURRENT_URL } from "@shared/constants/storage-keys";
import { getCurrentInstitution, getLocalStorageItem, isEmptyObj } from "@shared/functions";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";

@Injectable({
	providedIn: "root"
})
export class UnrestrictedRouteGuard implements CanActivate {
	constructor(private router: Router, private authenticationService: AuthenticationService) {}

	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
		const isAuthenticated = this.authenticationService.isAuthenticated();
		if (isAuthenticated) {
			console.log({permissions: this.authenticationService.currentUserPermissions});
			let route = this.getValidUrl(this.authenticationService.defaultURL);

			this.router.navigate([route]).then();
		}
		return !isAuthenticated;
	}

	private getValidUrl(route: string): string {
		if(!getCurrentInstitution() || isEmptyObj(this.authenticationService.currentUserPermissions)) return MAIN_MENU_ROUTES.selectInstitution;


		if(!route) {
			route = getLocalStorageItem(STORAGE_KEY_CURRENT_URL) ?? FORBIDDEN_URL;
		}

		return route;
	}
}
