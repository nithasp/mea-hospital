import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from "@angular/router";
import { STORAGE_KEY_USER_PREFERENCES } from "@shared/constants/storage-keys";
import { getLocalStorageItem } from "@shared/functions/storage.functions";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";

@Injectable({
	providedIn: "root"
})
export class RestrictedRouteGuard implements CanActivate {
	constructor(private router: Router, private authenticationService: AuthenticationService) {}

	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
		const isAuthenticated = this.authenticationService.isAuthenticated();
		if (!isAuthenticated) {
			this.router.navigate(["/login"]).then();
			return false;
		}
		// NOTE: added route data to select-institution route in app routing as same guard is used in restricted modules as well
		const userPreferences = JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string);
		// if (!userPreferences && !route.data["institutionSelection"]) {
		// 	this.router.navigate(["select-institution"]).then();
		// 	return false;
		// }
		return isAuthenticated;
	}
}
