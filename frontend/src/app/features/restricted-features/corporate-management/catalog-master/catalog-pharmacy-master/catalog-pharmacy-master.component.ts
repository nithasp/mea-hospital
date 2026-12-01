import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-catalog-pharmacy-master",
	templateUrl: "./catalog-pharmacy-master.component.html",
	styleUrls: ["./catalog-pharmacy-master.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class CatalogPharmacyMasterComponent extends BaseComponent implements OnInit, AfterViewInit {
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
		this.router.navigate(["unit"], { queryParams: { module: CATALOG_CONFIG.PHARMACY.key }, relativeTo: this.route });
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "unit",
					path: "unit",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "form_name",
					path: "dosage-form",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "category",
					path: "category",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "drug_family",
					path: "drug-family",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "drug_type",
					path: "drug-type",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "prescription_value",
					path: "prescription-value"
				},
				{
					tabName: "prescription_code",
					path: "prescription-code",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
				},
				{
					tabName: "drug_severity",
					path: "drug-severity",
					queryParams: { module: CATALOG_CONFIG.PHARMACY.key }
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
