import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";
import { CorpServiceItemViewModel } from "@shared/models/view/corp-service-item.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { Observable } from "rxjs";

@Component({
	selector: "app-service-item-view",
	templateUrl: "./service-item-view.component.html",
	styleUrls: ["./service-item-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceItemViewComponent {
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: any }> = new EventEmitter<{
		actionType: string;
		viewModalData: any;
	}>();

	@ViewChild("ServiceViewDrawer") ServiceViewDrawer: DrawerComponent;

  constructor(private translocoService: TranslocoService) {}

	public statusEnum = StatusEnum;
	public viewModalData: CorpServiceItemViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
  public currentTab: number = 0;
  public getRoute = "service/pricing"
  public itemId: number

  public menuTabList: Array<{ title: Observable<string>; link: string }> = [
		{
			title: this.translocoService.selectTranslate("service_item", {}, "corpServiceCatalog"),
			link: "/corporate-management/service-catalog/service-item"
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpServiceCatalog"),
			link: "corporate-management/service-catalog/service-item"
		},
		{
			title: this.translocoService.selectTranslate("permission_control", {}, "corpServiceCatalog"),
			link: "corporate-management/service-catalog/service-item"
		}
	];

  public pricingModuleEnum = CorpPricingModuleEnum;

	public toggleDrawer() {
		this.ServiceViewDrawer.toggle();
	}

  public updateCurrentTab(index: number){
    this.currentTab = index;
  }

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
