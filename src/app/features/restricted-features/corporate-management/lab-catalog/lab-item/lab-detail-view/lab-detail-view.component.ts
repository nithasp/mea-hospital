import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { Observable } from "rxjs";

@Component({
	selector: "app-lab-detail-view",
	templateUrl: "./lab-detail-view.component.html",
	styleUrls: ["./lab-detail-view.component.scss"]
})
export class LabDetailViewComponent {
	@ViewChild("labItemDrawer") labItemDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: CorpLabItemViewModel }> =
		new EventEmitter<{ actionType: string; viewModalData: CorpLabItemViewModel }>();

	constructor(private translocoService: TranslocoService) {}

	public statusEnum = StatusEnum;
	public viewModalData: CorpLabItemViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
  public currentTab: number = 0;
  public getRoute = "lab_item/pricing"
  public itemId: number;


	public menuTabList: Array<{ title: Observable<string>; link: string }> = [
		{
			title: this.translocoService.selectTranslate("lab_item", {}, "corporateManagement"),
			link: "/corporate-management/lab-catalog/lab-item"
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corporateManagement"),
			link: "corporate-management/lab-catalog/pricing"
		},
		// {
		// 	title: this.translocoService.selectTranslate("permission_control", {}, "corporateManagement"),
		// 	link: "corporate-management/lab-catalog/permission_control"
		// }
	];
  public pricingModuleEnum = CorpPricingModuleEnum;

	public toggleDrawer() {
		this.labItemDrawer.toggle();
	}

  public updateCurrentTab(index: number){
    this.currentTab = index;
  }

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
