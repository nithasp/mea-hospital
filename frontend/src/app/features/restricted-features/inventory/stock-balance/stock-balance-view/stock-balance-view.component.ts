import { Component, TemplateRef, ViewChild } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { InventoryStockBalanceViewModel } from '@shared/models/view/inventory-stock-balance.view';
import { InventoryStockBalanceWrapperServices } from '@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { finalize } from 'rxjs';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';

@Component({
  selector: 'app-stock-balance-view',
  templateUrl: './stock-balance-view.component.html',
  styleUrl: './stock-balance-view.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class StockBalanceViewComponent extends BaseComponent  {
  public isLoading : boolean = false;
	public inventoryType: string;
  public tabs:any;
  public itemList:any;
  @ViewChild("balanceTemplate") balanceTemplate: TemplateRef<any>;
	@ViewChild("itemMovementTemplate") itemMovementTemplate: TemplateRef<any>;
  public columns: any = [];
	public totalItems: number = 0;
  public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

  public stockBalanceItemId: number;
  public viewModelData: InventoryStockBalanceViewModel;
  public stockDetail : InventoryMasterStockOverviewViewModel;

  constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
    private router: Router,
		private stockBalanceWrapperServices: InventoryStockBalanceWrapperServices,
    private headerStockStateService: InventoryHeaderStockStateService,
  ){
    super()
  }

  ngOnInit(): void {
		this.inventoryType = this.activatedRoute.snapshot.params["inventoryType"];
    this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.stockBalanceItemId = params["stockBalanceItemId"] ?? null;

    })

    this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
      if(res){
        this.stockDetail = res;        
      }
    });
    this.getDataById();
	}

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
      this.tabs = [
				{
					id: "balance_all_stock",
					label$: this.translocoService.selectTranslate("balance_all_stock", {}, "inventoryStockBalance"),
					contentTemplate: this.balanceTemplate
				},
				{
					id: "item_movement",
					label$: this.translocoService.selectTranslate("item_movement", {}, "inventoryStockBalance"),
					contentTemplate: this.itemMovementTemplate
				}
			];
		}, TABLE_LOAD_DELAY);
	}

  private getDataById(){
    //this.isLoading = true;
    this.stockBalanceWrapperServices.getStockBalanceById(this.stockBalanceItemId).pipe(this.pickFirstOrUntil(),finalize(() => (this.isLoading = false)))
    .subscribe({
      next: res => {
        this.viewModelData = res;
      }
    })
  }
  

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("stock_balance", {}, "inventoryStockBalance"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryStockBalance"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("stock_balance", {}, "inventoryStockBalance"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}`
				},
				{
					label: this.translocoService.selectTranslate("item_detail", {}, "inventoryStockBalance"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/${this.inventoryType}/view`
				}
			]
		});
	}


  public backToList() {
    this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/${this.inventoryType}`])
  }

  public onTabChange(selectedTab: string | number) {}


}
