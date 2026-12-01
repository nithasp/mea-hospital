import { AfterViewInit, Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-catalog-services-master",
	templateUrl: "./catalog-services-master.component.html",
	styleUrls: ["./catalog-services-master.component.scss"]
})
export class CatalogServicesMasterComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = false;
	public listingTabs: { tabName: string; path: string; queryParams?: { [key: string]: string } }[] = [];

	constructor(
		private catalogMasterStateService: CatalogMasterStateService,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
	}
	ngOnInit(): void {
		this.router.navigate(["service_category"], {
			queryParams: { module: CATALOG_CONFIG.SERVICES.key },
			relativeTo: this.route
		});
	}
	ngAfterViewInit(): void {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "category",
					path: "service_category",
					queryParams: { module: CATALOG_CONFIG.SERVICES.key }
				},
				{
					tabName: "unit",
					path: "service_unit",
					queryParams: { module: CATALOG_CONFIG.SERVICES.key }
				}
			];
		}, 500);
	}

	override ngOnDestroy(): void {
		this.catalogMasterStateService.resetState();
	}
}
