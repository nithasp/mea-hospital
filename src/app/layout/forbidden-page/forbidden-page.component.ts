import { CommonModule, Location } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FORBIDDEN_URL } from "@shared/constants/menu-routes";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { ButtonComponent } from "@ui/button/button.component";

@Component({
	selector: "app-forbidden-page",
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent],
	templateUrl: "./forbidden-page.component.html",
	styleUrls: ["./forbidden-page.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "layout" }]
})
export class ForbiddenPageComponent extends BaseComponent implements OnInit {
	constructor(
		private router: Router,
		private authenticationService: AuthenticationService,
		private location: Location
	) {
		super();
	}

	ngOnInit(): void {
		this.authenticationService
			.currendefaultURL$
			.pipe(this.pickUntil())
			.subscribe(res => {
				if(res != "" && this.authenticationService.defaultURL != "" && this.authenticationService.defaultURL !== FORBIDDEN_URL && this.router.url != this.authenticationService.defaultURL) {
					this.onHome();
				}
			})
	}

	onHome() {
		this.router.navigateByUrl(this.authenticationService.getRelativeHomeUrl()).then();
	}

	onBack() {
		const currentUrl = localStorage.getItem("currentUrl");
		if (currentUrl) {
			this.router.navigateByUrl(currentUrl).then();
		} else {
			this.location.back();
		}
	}
}
