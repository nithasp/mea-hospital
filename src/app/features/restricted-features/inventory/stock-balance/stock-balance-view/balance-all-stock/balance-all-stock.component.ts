import { Component, Input, TemplateRef, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { formatChipset, isNullOrUndefined } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { InventoryStockBalanceAllStockViewModel } from '@shared/models/view/inventory-stock-balance-all-stock.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { InventoryStockBalanceWrapperServices } from '@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { finalize, debounceTime } from 'rxjs';
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { StockBalanceBatchNoViewModel } from '@shared/models/view/inventory-stock-balance.view';
import { IChipSet } from '@ui/chips/chips.interfaces';

@Component({
	selector: 'app-balance-all-stock',
	templateUrl: './balance-all-stock.component.html',
	styleUrl: './balance-all-stock.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class BalanceAllStockComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("batchTemplate") batchTemplate!: TemplateRef<any>;
	@ViewChild("expiryTemplate") expiryTemplate!: TemplateRef<any>; 
	@ViewChild("batchNoTemplate") batchNoTemplate!: TemplateRef<any>;
	@Input() viewModelData : any;
  @Input() selectedStockDetailData : any;
	public isLoading: boolean = false;
	//   TODO remove mock-data after API Integration
	public balanceAllStockList: InventoryStockBalanceAllStockViewModel[] = [];
	public columns: any = [];
	public balanceTableColumns: any = [];
	public totalItems: number = 0;
	public DEFAULT_PAGE_SIZE = 20;
	public DEFAULT_PAGE_OPTIONS = [20,50,100];
	public pageConfig: any = {
		page_no: 1,
		page_size: 20,
	};
  public itemInfoId:number;
  public stockCategoryOptions: Array<AutoCompleteOption<any>> = [];
	public statusEnum = StatusEnum;
	constructor(private translocoService: TranslocoService, private utilityService: UtilityService,
		private stockBalanceWrapperServices: InventoryStockBalanceWrapperServices,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices) {
		super();
	}

  ngOnInit(): void {}

	ngAfterViewInit(): void {
		setTimeout(() => {     
      this.itemInfoId = this.viewModelData?.inventory_item_info?.id;   
      this.pageConfig.inventory_type = this.viewModelData?.inventory_type?.id;
      this.pageConfig.stock_overview_id = this.selectedStockDetailData?.id;     
      this.stockOverviewListApiByItemId();
			this.setTableConfig();
			this.balanceAllStock();
		}, TABLE_LOAD_DELAY);
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public stockOverviewListApiByItemId() {    
		this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByItemID(this.itemInfoId)
			.pipe(
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: (response: any) => {     
          this.stockCategoryOptions = [];
          response.stock_overviews.forEach((item: any, index : number)=>{    
            let newObject:any = {}
            newObject['id'] = item?.stock_overview?.id
            newObject['value'] = item?.stock_overview?.stock_name
            newObject['thaiValue'] = item?.stock_overview?.stock_name
            this.stockCategoryOptions.push(newObject);             
          }); 
          let newObject = { ...this.stockCategoryOptions[0] };
					newObject.id = "All";
					newObject.value = "All";
					newObject.thaiValue = "All";
					this.stockCategoryOptions.unshift(newObject);                 
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public setTableConfig(): void {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("stock_name", {}, "inventoryStockBalance"),
				valueFieldPath: ["stock_name"],
				fieldId: "stock_name",
				showExpand: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "batch_no",
				cellTemplate: this.batchTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("remain_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["remaining_quantity"],
				fieldId: "remaining_quantity",
			},
			{
				columnLabel: this.translocoService.selectTranslate("amount", {}, "inventoryStockBalance"),
				valueFieldPath: ['amount'],
				fieldId: "amount",
			}
		];

		this.balanceTableColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "is_active",
				formatter: (rowData: any) => {
					return " ";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryStockBalance"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
				cellTemplate: this.batchNoTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfg_date", {}, "inventoryStockBalance"),
				valueFieldPath: ['mfg_date'],
				fieldId: "mfg_date",
			},
			{
				columnLabel: this.translocoService.selectTranslate("expire_date", {}, "inventoryStockBalance"),
				valueFieldPath: ['expiry_date'],
				fieldId: "expiry_date",
				cellTemplate: this.expiryTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("remain_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryStockBalance"),
				valueFieldPath: null,
				fieldId: "id",
				formatter: (rowData: any) => {
					return " ";
				}
			},
		]
	}

  public formatBatchChipSet(values: StockBalanceBatchNoViewModel[]) {
		return values?.map((ele: StockBalanceBatchNoViewModel) => {
			return { id: ele.batch_no, value: ele?.batch_no, status: ele?.is_alert ? "error": "accent" };
		}) as IChipSet[];
	}


	public stockNameSelectedChanges(data: any) {
		if(data?.id && data.value !== 'All'){
			this.pageConfig.stock_overview_id = data?.id;
			this.balanceAllStock();
		}
		else{
			delete this.pageConfig.stock_overview_id;
			this.balanceAllStock();
		}
	}

	public balanceAllStock() {
		this.isLoading = true;
		this.stockBalanceWrapperServices
			.getStockBalanceAllStock(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.balanceAllStockList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
