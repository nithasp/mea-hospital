import { Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-radiology-catalog-layout",
	templateUrl: "./radiology-catalog-layout.component.html",
	styleUrls: ["./radiology-catalog-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class RadiologyCatalogLayoutComponent extends BaseComponent {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "radiology_item",
			icon: "x-ray-symbol",
			path: "/corporate-management/radiology-catalog/radiology-item"
		},
		{
			tabName: "radiology_group",
			icon: "seed-configuration",
			path: "/corporate-management/radiology-catalog/radiology-group"
		}
	];

	
	public toggleListUrl = [
		"/corporate-management/radiology-catalog/radiology-item",
		"/corporate-management/radiology-catalog/radiology-group"
	];

	constructor(private translocoService: TranslocoService, 
              public router: Router, 
              private route: ActivatedRoute,
            ) {
              super()
  };

}
