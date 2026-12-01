import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { Observable } from "rxjs";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { RadiologyItemViewModel } from "@shared/models/view/corp-radiology-item.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	selector: "app-radiology-item-view",
	templateUrl: "./radiology-item-view.component.html",
	styleUrls: ["./radiology-item-view.component.scss"]
})
export class RadiologyItemViewComponent {
	@ViewChild("radiologyItemDrawer") radiologyItemDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: RadiologyItemViewModel }> =
		new EventEmitter<{ actionType: string; viewModalData: RadiologyItemViewModel }>();

	constructor(private translocoService: TranslocoService) {}

	public statusEnum = StatusEnum;
	public viewModalData: RadiologyItemViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
  public currentTab: number = 0;
  public itemId: number;
  public getRoute = "radiology_item/pricing"


	public menuTabList: Array<{ title: Observable<string>; link: string }> = [
		{
			title: this.translocoService.selectTranslate("radiology_item", {}, "corpRadiologyCatalog"),
			link: "/corporate-management/radiology-catalog/radiology-item"
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpRadiologyCatalog"),
			link: "corporate-management/radiology-catalog/pricing"
		},
		{
			title: this.translocoService.selectTranslate("permission_control", {}, "corpRadiologyCatalog"),
			link: "corporate-management/radiology-catalog/permission_control"
		}
	];

  public pricingModuleEnum = CorpPricingModuleEnum;

	public toggleDrawer() {
		this.radiologyItemDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

  public updateCurrentTab(index: number){
    this.currentTab = index;
  }
}
