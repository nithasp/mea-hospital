import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

@Component({
	selector: "app-catalog-radiology-master",
	templateUrl: "./catalog-radiology-master.component.html",
	styleUrls: ["./catalog-radiology-master.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class CatalogRadiologyMasterComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading = false;

	public listingTabs: { tabName: string; path: string; queryParams?: { [key: string]: string } }[] = [];

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_CATALOGS_FETCH);

	constructor(
		private catalogMasterStateService: CatalogMasterStateService,
		private router: Router,
		private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.router.navigate(["modality"], {
			queryParams: { module: CATALOG_CONFIG.RADIOLOGY.key },
			relativeTo: this.route
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "modality_type",
					path: "modality",
					queryParams: { module: CATALOG_CONFIG.RADIOLOGY.key }
				},
				{
					tabName: "category",
					path: "category",
					queryParams: { module: CATALOG_CONFIG.RADIOLOGY.key }
				},
				{
					tabName: "order_unit",
					path: "unit",
					queryParams: { module: CATALOG_CONFIG.RADIOLOGY.key, type: "order" }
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
