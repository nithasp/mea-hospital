import { Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { InventoryMasterInventoryItemStateService } from "@shared/services/local-services/state/inventory-master-inventory-item-state-service.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

@Component({
	selector: "app-inventory-item-history",
	templateUrl: "./inventory-item-history.component.html",
	styleUrl: "./inventory-item-history.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterInventoryItem" }]
})
export class InventoryItemHistoryComponent extends BaseComponent implements OnInit {
	@ViewChild("purchaseHistoryTemplate") purchaseHistoryTemplate: TemplateRef<any>;
	@ViewChild("dispenseHistoryTemplate") dispenseHistoryTemplate: TemplateRef<any>;

	public inventoryType: string;
	public isView: boolean;
	public itemId: number;
	public isLoading: boolean = false;
	public tabs: ITab[];
	public selectedTab: number = 0;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private inventoryMasterInventoryItemStateService: InventoryMasterInventoryItemStateService
	) {
		super();
	}

	ngOnInit(): void {
		this.inventoryType = this.route.snapshot.params["inventoryType"];
		this.isView = this.route.snapshot.data["isView"];
		this.itemId = Number(this.route.snapshot.params["id"]);
		this.setStateDetails();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.tabs = [
				{
					id: "purchase_history",
					label$: this.translocoService.selectTranslate("purchase_history", {}, "inventoryMasterInventoryItem"),
					contentTemplate: this.purchaseHistoryTemplate
				},
				{
					id: "dispense_history",
					label$: this.translocoService.selectTranslate("dispense_history", {}, "inventoryMasterInventoryItem"),
					contentTemplate: this.dispenseHistoryTemplate
				}
			];
		}, TABLE_LOAD_DELAY);
	}

	public setStateDetails() {
		this.inventoryMasterInventoryItemStateService.setInventoryItemId(this.itemId);
		this.inventoryMasterInventoryItemStateService.setInventoryItemType(this.inventoryType);
		this.inventoryMasterInventoryItemStateService.setInventoryItemMode(this.isView ? "view" : null);
	}

	public routeToBack() {
		this.router.navigateByUrl(
			`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/list/${this.inventoryType}`
		);
	}

}
