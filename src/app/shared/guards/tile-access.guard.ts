import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from "@angular/router";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";

@Injectable({
	providedIn: "root"
})
export class TileAccessGuard implements CanActivate {
	constructor(
		private authenticationService: AuthenticationService,
		private location: Location,
		private router: Router
	) {}

	canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
		const hasWriteAccess = this.authenticationService.hasWriteAccess(next.data["writeAccessKey"]);
		if (hasWriteAccess) {
			return true;
		}
		if (this.router.navigated) {
			this.location.back();
		} else {
			const parentUrl = state.url.split("/").slice(0, 3).join("/");
			this.router.navigate([parentUrl]);
		}
		return false;
	}
}
