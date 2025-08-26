import { AfterViewInit, Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { GovernmentManagementViewModel } from "@shared/models/view/government-management.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";

@Component({
	selector: "app-government-management-view",
	templateUrl: "./government-management-view.component.html",
	styleUrls: ["./government-management-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerGovernmentManagement" }]
})
export class GovernmentManagementViewComponent extends BaseComponent {
	@ViewChild("governmentManagementViewDrawer") governmentManagementViewDrawer: DrawerComponent;

	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: GovernmentManagementViewModel }> =
		new EventEmitter<{ actionType: string; viewModalData: GovernmentManagementViewModel }>();

	public selectedMenuTab: number = 0;
	public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("information", {}, "payerGovernmentManagement"),
			link: "/payer-type/government-management",
			isDynamic: false
		},
		{
			title: this.translocoService.selectTranslate("government_plan", {}, "payerGovernmentManagement"),
			link: "/payer-type/government-management",
			isDynamic: false
		}
	];

	public viewModalData: GovernmentManagementViewModel;
	public showInfoEdit: boolean = true;
	public showInfoDelete: boolean = false;
	public showPlanEdit: boolean = true;
	public showPlanDelet: boolean = false;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	public menuTabChanged(tabIndex: number) {
		this.selectedMenuTab = tabIndex;
	}

	public toggleDrawer() {
		this.governmentManagementViewDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
