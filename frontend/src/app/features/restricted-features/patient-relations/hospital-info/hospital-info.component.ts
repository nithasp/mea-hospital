/* eslint-disable prettier/prettier */
import { filter } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { Title } from "@angular/platform-browser";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-hospital-info",
	templateUrl: "./hospital-info.component.html",
	styleUrls: ["./hospital-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class HospitalInfoComponent extends BaseComponent implements OnInit {
	pageTitle: string = "Hospital Information";
	activeTab: string = "aboutus";
	loading: boolean = true;

	constructor(private router: Router, private route: ActivatedRoute, private titleService: Title) {
    super()
  }

	ngOnInit(): void {
		this.updateActiveTab();
		this.updatePageTitle();
		this.router.events.pipe(filter(event => event instanceof NavigationEnd)).pipe(this.pickUntil()).subscribe(event => {
			const path = this.route.firstChild?.snapshot.routeConfig?.path;
			this.activeTab = path || "aboutus";
			this.updatePageTitle(); // Call the function to update the page title immediately when the component loads
		});
	}

	updateActiveTab() {
		const child: ActivatedRoute | null = this.route.firstChild;
		const path = child?.snapshot.routeConfig?.path;
		this.activeTab = path || "aboutus"; // Set default tab to "aboutus" if no child route is activated
	}

	isActiveTab(tab: string): boolean {
		return this.activeTab === tab;
	}

	navigateToTab(tab: string): void {
		this.activeTab = tab;
		this.router.navigate([tab], { relativeTo: this.route });
	}

	updatePageTitle() {
		const child: ActivatedRoute | null = this.route.firstChild;
		let title = child && child.snapshot.data["title"];
		if (title) {
			this.titleService.setTitle(`WEB HIS V1 - ${title}`);
			this.pageTitle = title;
		}
	}
}
