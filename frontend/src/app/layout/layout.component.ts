import { Component, OnInit } from "@angular/core";
import {
	NavigationCancel,
	NavigationEnd,
	NavigationError,
	NavigationStart,
	RouteConfigLoadEnd,
	RouteConfigLoadStart,
	Router
} from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	STORAGE_KEY_CURRENT_URL,
	STORAGE_KEY_FILTER,
	STORAGE_KEY_USER_PREFERENCES
} from "@shared/constants/storage-keys";
import {
	removeLocalStorageItems,
	removeSessionStorageItem,
	setLocalStorageItem
} from "@shared/functions/storage.functions";
import { debounceTime, fromEvent } from "rxjs";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { finalize } from "rxjs/operators";

@Component({
	selector: "app-layout",
	templateUrl: "./layout.component.html",
	styleUrls: ["./layout.component.scss"]
})
export class LayoutComponent extends BaseComponent implements OnInit {
	loadingRouteConfig = false;
	timeoutId: any;
	timeoutDuration: number;

	constructor(private router: Router, private authenticationService: AuthenticationService) {
		super();
		this.handleNavigationEvents();
	}

	ngOnInit() {
		this.getCurrentUserDetails();
	}

	get isDefaultURLLoading(): boolean {
		return this.authenticationService.isDefaultURLLoading;
	}

	getCurrentUserDetails() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: user => {
				if (!user.isTimeOutCnf) return;
				this.timeoutDuration = user.timeOutDuration;
				this.resetTimer();
				this.trackUserActiveState();
			}
		});
	}

	resetTimer() {
		clearTimeout(this.timeoutId);
		this.timeoutId = setTimeout(() => {
			this.logout();
		}, this.timeoutDuration * 60 * 1000);
	}

	logout() {
		this.authenticationService
			.logoutUser()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.authenticationService.flushTokenAndUserInfo();
					removeLocalStorageItems([STORAGE_KEY_CURRENT_URL, STORAGE_KEY_USER_PREFERENCES]);
					removeSessionStorageItem(STORAGE_KEY_FILTER);
					this.router.navigate(["/login"]);
				})
			)
			.subscribe();
	}

	trackUserActiveState(): void {
		fromEvent(window, "mousemove")
			.pipe(debounceTime(0))
			.subscribe(() => {
				this.resetTimer();
			});
		fromEvent(window, "keydown")
			.pipe(debounceTime(0))
			.subscribe(() => {
				this.resetTimer();
			});
	}

	handleNavigationEvents() {
		this.router.events.pipe(this.pickUntil()).subscribe({
			next: event => {
				if (event instanceof NavigationStart) {
					this.loadingRouteConfig = true;
				} else if (
					event instanceof RouteConfigLoadEnd ||
					event instanceof NavigationCancel ||
					event instanceof NavigationError
				) {
					this.loadingRouteConfig = false;
				}

				if (event instanceof NavigationEnd) {
					// do not record login / forbidden url
					if (!event.url.includes("login") && !event.url.includes("forbidden")) {
						setLocalStorageItem(STORAGE_KEY_CURRENT_URL, event.url);
					}
					this.loadingRouteConfig = false;
				}
			},
			error: () => {
				this.loadingRouteConfig = false;
			}
		});
	}
}
