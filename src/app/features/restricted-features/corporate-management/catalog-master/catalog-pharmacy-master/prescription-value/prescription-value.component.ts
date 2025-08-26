import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-prescription-value",
	templateUrl: "./prescription-value.component.html",
	styleUrls: ["./prescription-value.component.scss"]
})
export class PrescriptionValueComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = false;

	public listingTabs: { tabName: string; path: string; queryParams?: { [key: string]: string } }[] = [];

	public currentRoute: string;

	constructor(
		private catalogMasterStateService: CatalogMasterStateService,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.router.events.pipe(this.pickUntil()).subscribe(event => {
			if (event instanceof NavigationEnd) {
				this.currentRoute = this.router.url.split("/").at(-1)?.split("?")[0] ?? "";
			}
		});

		this.router.navigate(["route"], { queryParams: { module: CATALOG_CONFIG.PHARMACY.key }, relativeTo: this.route });
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "route",
					path: "route",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "frequency",
					path: "frequency",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "intake",
					path: "intake",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				}
			];
		}, 500);
	}

	public hasChanges() {
		return true;
	}

	override ngOnDestroy(): void {
		this.catalogMasterStateService.resetState();
	}
}
