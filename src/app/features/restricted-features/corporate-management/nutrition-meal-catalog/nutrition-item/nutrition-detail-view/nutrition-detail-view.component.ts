import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { Observable } from "rxjs";

@Component({
  selector: 'app-nutrition-detail-view',
  templateUrl: './nutrition-detail-view.component.html',
  styleUrls: ['./nutrition-detail-view.component.scss']
})
export class NutritionDetailViewComponent {
	@ViewChild("nutritionItemDrawer") nutritionItemDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: any }> =
		new EventEmitter<{ actionType: string; viewModalData: any }>();

	constructor(private translocoService: TranslocoService) {}

	public statusEnum = StatusEnum;
	public viewModalData: any;
  public itemId: number;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
  public currentTab: number = 0;
  public getRoute = "nutrition_item/pricing"

	public menuTabList: Array<{ title: Observable<string>; link: string }> = [
		{
			title: this.translocoService.selectTranslate("nutrition_item", {}, "corpCatalogMaster"),
			link: "/corporate-management/nutrition-meal-catalog/nutrition-item"
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpCatalogMaster"),
			link: "corporate-management/lab-catalog/pricing"
		},
		{
			title: this.translocoService.selectTranslate("permission_control", {}, "corpCatalogMaster"),
			link: "corporate-management/lab-catalog/permission_control"
		}
	];

  public pricingModuleEnum = CorpPricingModuleEnum;

	public toggleDrawer() {
		this.nutritionItemDrawer.toggle();
	}

  public updateCurrentTab(index: number){
    this.currentTab = index;
  }

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
