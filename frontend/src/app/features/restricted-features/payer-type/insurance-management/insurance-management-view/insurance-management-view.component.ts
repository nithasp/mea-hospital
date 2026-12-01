import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";

@Component({
	selector: "app-insurance-management-view",
	templateUrl: "./insurance-management-view.component.html",
	styleUrls: ["./insurance-management-view.component.scss"]
})
export class InsuranceManagementViewComponent {
	@ViewChild("insuranceManagementViewDrawer") insuranceManagementViewDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: InsuranceManagementViewModel }> =
		new EventEmitter<{ actionType: string; viewModalData: InsuranceManagementViewModel }>();

	constructor(private translocoService: TranslocoService, private router: Router) {}

	// public statusEnum = StatusEnum;
	public selectedMenuTab: number = 0;
	public viewModalData: InsuranceManagementViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

	public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("information", {}, "payerInsuranceManagement"),
			link: "/payer-type/insurance-management",
			isDynamic: false
		},
		{
			title: this.translocoService.selectTranslate("insurance_plan", {}, "payerInsuranceManagement"),
			link: "/payer-type/insurance-management",
			isDynamic: false
		}
	];

	public toggleDrawer() {
		this.insuranceManagementViewDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		//this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
		this.router.navigate([
			`/payer-type/insurance-management/${this.viewModalData?.id}/${this.viewModalData?.company_id}/update`
		]);
	}

	public menuTabChanged(tabIndex: number) {
		this.selectedMenuTab = tabIndex;
	}
}
