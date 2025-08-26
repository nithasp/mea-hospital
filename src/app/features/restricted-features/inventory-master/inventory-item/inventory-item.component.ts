import { combineLatest, Subscription, tap } from "rxjs";

import { AfterViewInit, Component, OnDestroy } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { InventoryMasterInventoryItemStateService } from "@shared/services/local-services/state/inventory-master-inventory-item-state-service.service";

@Component({
	selector: "app-inventory-item",
	templateUrl: "./inventory-item.component.html",
	styleUrls: ["./inventory-item.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterInventoryItem" }]
})
export class InventoryItemComponent extends BaseComponent implements AfterViewInit, OnDestroy {
	public toggleListUrl = [
		"/inventory-master/inventory-items/list/all",
		"/inventory-master/inventory-items/list/medicine",
		"/inventory-master/inventory-items/list/supply",
		"/inventory-master/inventory-items/list/equipment_asset",
		"/inventory-master/inventory-items/list/services",
		"/inventory-master/inventory-items/list/consumable"
	];

	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "all_inventory_type",
			icon: "inventory",
			path: "/inventory-master/inventory-items/list/all"
		},
		{
			tabName: "medicine",
			icon: "medicine",
			path: "/inventory-master/inventory-items/list/medicine"
		},
		{
			tabName: "supply",
			icon: "supply",
			path: "/inventory-master/inventory-items/list/supply"
		},
		{
			tabName: "equipment_asset",
			icon: "surgery",
			path: "/inventory-master/inventory-items/list/equipment_asset"
		},
		{
			tabName: "service",
			icon: "service-catalog",
			path: "/inventory-master/inventory-items/list/services"
		},
		{
			tabName: "consumable",
			icon: "nutrition-meal",
			path: "/inventory-master/inventory-items/list/consumable"
		}
	];

	public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("item_info", {}, "inventoryMasterInventoryItem"),
			link: "/inventory-master/inventory-items/create/medicine/item",
			pathMatch: "/inventory-master/inventory-items/create/medicine/item"
		},
		{
			title: this.translocoService.selectTranslate("supplier", {}, "inventoryMasterInventoryItem"),
			link: "/inventory-master/inventory-items/medicine/supplier/create",
			pathMatch: "/inventory-master/inventory-items/medicine/supplier/",
			isDisabled: true
		},
    {
			title: this.translocoService.selectTranslate("inventory_history", {}, "inventoryMasterInventoryItem"),
			link: "/inventory-master/inventory-items/medicine/supplier/create",
			pathMatch: "/inventory-master/inventory-items/medicine/supplier/",
      isDisabled: true
      
		}
	];

	private subscriptions = new Subscription();

	constructor(
		public router: Router,
		private inventoryMasterInventoryItemStateService: InventoryMasterInventoryItemStateService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService
	) {
		super();

		this.initializeStateHandling();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2ForTab("create");
		}, TABLE_LOAD_DELAY);
	}

	override ngOnDestroy(): void {
		this.subscriptions.unsubscribe();
	}

	private initializeStateHandling() {
		this.handleStateChanges();
	}

	private handleStateChanges() {
		this.subscriptions.unsubscribe();
		this.subscriptions = new Subscription();

		const stateChanges = combineLatest([
			this.inventoryMasterInventoryItemStateService._inventoryItemId$,
			this.inventoryMasterInventoryItemStateService._inventoryItemMode$,
			this.inventoryMasterInventoryItemStateService._inventoryItemType$
		])
			.pipe(
				tap(res => {
					// console.log(res);
				}),
				this.pickUntil()
			)
			.subscribe({
				next: ([itemId, mode, type]) => this.updateLinksOnItemIdAndModeChange(itemId, mode, type),
				error: err => console.error(err)
			});
		this.subscriptions.add(stateChanges);
	}

	private updateLinksOnItemIdAndModeChange(itemId: number | null, mode: string | null, type: string | null) {
		if (!itemId || !mode || !type) {
			this.menuTabList[0].link = `/inventory-master/inventory-items/create/${type}/item`;
			this.menuTabList[1].isDisabled = true;
      this.menuTabList[2].isDisabled = true;
			return;
		}

		this.menuTabList[0].link = `/inventory-master/inventory-items/${mode}/${type}/item/${itemId}`;
		this.menuTabList[1].link = `/inventory-master/inventory-items/${type}/supplier/${mode}/${itemId}`;
		this.menuTabList[1].isDisabled = false;

    this.menuTabList[2].isDisabled = false;
    this.menuTabList[2].link = `/inventory-master/inventory-items/${type}/history/${itemId}`
	}

	public tabChanged(tabName: string) {
		this.subscriptions.unsubscribe();
		this.inventoryMasterInventoryItemStateService.setInventoryItemType(tabName);
		this.handleStateChanges();
		this.setBreadcrumbV2ForTab(tabName);
	}

	private setBreadcrumbV2ForTab(tabName: string) {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory_item", {}, "inventoryMasterInventoryItem"),
			items: [
				{
					label: this.translocoService.selectTranslate(tabName, {}, "inventoryMasterInventoryItem"),
					url: `/inventory-master/inventory-items/list/${tabName}`
				}
			]
		});
	}
}
