import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-catalog-supply-master",
	templateUrl: "./catalog-supply-master.component.html",
	styleUrls: ["./catalog-supply-master.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class CatalogSupplyMasterComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = false;
	public listingTabs: { tabName: string; path: string; queryParams?: { [key: string]: string } }[] = [];

	constructor(
		private translocoService: TranslocoService,
		private catalogMasterStateService: CatalogMasterStateService,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
	}
	ngOnInit(): void {
		this.router.navigate(["supply_category"], {
			queryParams: { module: CATALOG_CONFIG.SUPPLY.key },
			relativeTo: this.route
		});
	}
	ngAfterViewInit(): void {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "category",
					path: "supply_category",
					queryParams: { module: CATALOG_CONFIG.SUPPLY.key }
				},
				{
					tabName: "unit",
					path: "supply_unit",
					queryParams: { module: CATALOG_CONFIG.SUPPLY.key }
				}
			];
		}, 500);
	}

	override ngOnDestroy(): void {
		this.catalogMasterStateService.resetState();
	}
}
