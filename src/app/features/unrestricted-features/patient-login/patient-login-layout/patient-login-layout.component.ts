import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { Component, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { filter } from "rxjs";

@Component({
	selector: "app-patient-login-layout",
	templateUrl: "./patient-login-layout.component.html",
	styleUrl: "./patient-login-layout.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientLogin" }]
})
export class PatientLoginLayoutComponent implements OnInit {
	public isLoginForm: boolean = false;
	public isLoginView: boolean = false;
	public isConsentView: boolean = false;

	constructor(private route: ActivatedRoute, private router: Router) {}

	ngOnInit(): void {
		this.updateRouteData();

		this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
			this.updateRouteData();
		});
	}

	updateRouteData(): void {
		const currentRoute = this.route.firstChild;
		currentRoute?.data.subscribe(data => {
			this.isLoginForm = data["isLoginForm"] || false;
			this.isLoginView = data["isLoginView"] || false;
			this.isConsentView = data["isConsentView"] || false;
		});
	}
}
