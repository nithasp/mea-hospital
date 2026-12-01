import { Observable } from "rxjs";

import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	selector: "app-pharmacy-item-view",
	templateUrl: "./pharmacy-item-view.component.html",
	styleUrls: ["./pharmacy-item-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyItemViewComponent {
	@ViewChild("pharmacyItemDrawer") pharmacyItemDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: CorpPharmacyItemViewModel }> =
		new EventEmitter<{ actionType: string; viewModalData: CorpPharmacyItemViewModel }>();

	constructor(private translocoService: TranslocoService) {}

	// public statusEnum = StatusEnum;
	public viewModalData: CorpPharmacyItemViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
  public currentTab: number = 0;
  public getRoute = "pharmacy/drug_pricing"
  public itemId: number;

	public menuTabList: Array<{ title: Observable<string>; link: string }> = [
		{
			title: this.translocoService.selectTranslate("drug_item", {}, "corpPharmacyCatalog"),
			link: "/corporate-management/pharmacy-catalog/pharmacy-item"
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpPharmacyCatalog"),
			link: "corporate-management/pharmacy-catalog/pricing"
		},
		{
			title: this.translocoService.selectTranslate("permission_control", {}, "corpPharmacyCatalog"),
			link: "corporate-management/pharmacy-catalog/permission_control"
		}
	];

  public pricingModuleEnum = CorpPricingModuleEnum;

	public toggleDrawer() {
		this.pharmacyItemDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

  public updateCurrentTab(index: number){
    this.currentTab = index;
  }
}
