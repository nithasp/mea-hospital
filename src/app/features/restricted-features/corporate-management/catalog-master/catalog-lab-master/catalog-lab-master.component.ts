import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-catalog-lab-master",
	templateUrl: "./catalog-lab-master.component.html",
	styleUrls: ["./catalog-lab-master.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class CatalogLabMasterComponent extends BaseComponent implements OnInit, AfterViewInit {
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
		this.router.navigate(["lab_class"], { queryParams: { module: CATALOG_CONFIG.LAB.key }, relativeTo: this.route });
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "lab_class",
					path: "lab_class",
					queryParams: { module: CATALOG_CONFIG.LAB.key }
				},
				{
					tabName: "specimen_id",
					path: "specimen",
					queryParams: { module: CATALOG_CONFIG.LAB.key }
				},
				{
					tabName: "category",
					path: "category",
					queryParams: { module: CATALOG_CONFIG.LAB.key }
				},
				{
					tabName: "order_result_unit",
					path: "unit",
					queryParams: { module: CATALOG_CONFIG.LAB.key }
				},
				{
					tabName: "patient_condition",
					path: "#"
				},
				{
					tabName: "tick_sheet",
					path: "#"
				}
			];
		}, 500);
	}

	override ngOnDestroy(): void {
		this.catalogMasterStateService.resetState();
	}
}
