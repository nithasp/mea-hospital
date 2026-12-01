import { Observable } from "rxjs";

import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { CorpSupplyItemViewModel } from "@shared/models/view/corp-supply-item.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	selector: "app-supply-item-view",
	templateUrl: "./supply-item-view.component.html",
	styleUrls: ["./supply-item-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }]
})
export class SupplyItemViewComponent {
	@ViewChild("supplyItemViewDrawer") supplyItemViewDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: any;
	}> = new EventEmitter<{ actionType: string; viewModalData: any }>();
	public viewModalData: CorpSupplyItemViewModel;
	public showEdit: boolean = true;
  public currentTab : number = 0;
  public getRoute = "supply/pricing"
  public itemId: number;

	constructor(private translocoService: TranslocoService) {}

	public menuTabList: Array<{ title: Observable<string>; link: string}> = [
		{
			title: this.translocoService.selectTranslate("supply_item", {}, "corpSupplyCatalog"),
			link: "/corporate-management/supply-catalog/supply-item",
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpSupplyCatalog"),
			link: "/corporate-management/supply-catalog/supply-item/pricing",
		},
		// {
		// 	title: this.translocoService.selectTranslate("permission_control", {}, "corpSupplyCatalog"),
		// 	link: "corporate-management/supply-catalog/permission_control"
		// }
	];

  public pricingModuleEnum = CorpPricingModuleEnum;

	public toggleDrawer() {
		this.supplyItemViewDrawer.toggle();
	}
	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

  public updateTab(index: number){
    this.currentTab = index;
  }
}
