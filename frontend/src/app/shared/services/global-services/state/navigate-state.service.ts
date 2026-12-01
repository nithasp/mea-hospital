import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";

@Injectable({
	providedIn: "root"
})
export class NavigateStateService extends BaseComponent {
	private history: string[] = [];

	constructor(private router: Router, private location: Location) {
		super();
		this.router.events.pipe(this.pickUntil()).subscribe(event => {
			if (event instanceof NavigationEnd) {
				this.history.push(event.urlAfterRedirects);
			}
		});
	}

	back(): void {
		this.history.pop();
		if (this.history.length > 0) {
			this.location.back();
		} else {
			this.router.navigateByUrl("/");
		}
	}
}
