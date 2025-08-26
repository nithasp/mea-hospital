import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { InventoryPoReceiveWrapperServices } from '@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service';
import { finalize } from 'rxjs';
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { IInventoryPoReceiveFilters } from '@shared/models/interfaces/filters/IInventoryPoReceiveFilters';
@Component({
  selector: 'app-purchase-order-receive',
  templateUrl: './purchase-order-receive.component.html',
  styleUrl: './purchase-order-receive.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseOrderReceive" }]
})
export class PurchaseOrderReceiveComponent extends BaseComponent implements OnInit, AfterViewInit {
  public isTabCountLoading = false;
  public pageConfig:IInventoryPoReceiveFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
  constructor(
		protected router: Router,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private headerStockStateService: InventoryHeaderStockStateService,	
		private sharedWrapperService: SharedWrapperService,
    private inventoryPoReceiveWrapperServices: InventoryPoReceiveWrapperServices
	) {
		super();
	}

  ngOnInit(): void {
    this.headerStockStateService._tabItemCountRefresh$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.tabItemCount();
			}
		});
  }

  ngAfterViewInit(): void {
    
  }

  public listingTabList: Array<{ tabName: string; icon: string; path: string; count: number }> = [
		{
			tabName: "pending",
			icon: "pending",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/pending`,
			count: 0
		},
    {
			tabName: "arrive",
			icon: "appointment",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/arrive`,
			count: 0
		},
    {
			tabName: "wronginv",
			icon: "warning-document",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/wronginv`,
			count: 0
		},
		{
			tabName: "complete",
			icon: "check-light",
			path: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/complete`,
			count: 0
		}
  ];

  public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/pending`,
    `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/arrive`,
    `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/wronginv`,
		`/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}/complete`
	];

  private tabItemCount() {
		this.isTabCountLoading = true;
		this.inventoryPoReceiveWrapperServices
			.getPoReceiveListCount(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isTabCountLoading = false))
			)
			.subscribe({
				next: (resp: any) => {
					this.listingTabList[0].count = resp?.content?.receive_po_pending_count ?? 0;
					this.listingTabList[1].count = resp?.content?.receive_po_arrived_count ?? 0;
          this.listingTabList[2].count = resp?.content?.receive_po_wrong_inv_count ?? 0;
          this.listingTabList[3].count = resp?.content?.receive_po_complete_count ?? 0;
				}
			});
	}

}
