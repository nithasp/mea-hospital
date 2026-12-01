import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { isSameDay, parseDate, removeEmptyOrNullFromObject } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IFilterConfig, IFilterData } from '@shared/models/interfaces/computed/IFilter';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { Observable, Subject, switchMap, timer, of } from 'rxjs';
import { AdjustStockItemListHelper } from './adjust-item-list.helper';
import { MatDialog } from "@angular/material/dialog";
import { DeleteInputDialogWrapperComponent } from '@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component';
import { DIALOG_WIDTH, MODAL_WIDTH } from '@shared/constants/utility';
import { AdjustStockHistoryListComponent } from '../adjust-stock-history-list/adjust-stock-history-list.component';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { ITableColumn, ITableRowSelectionFormatter } from '@ui/tables/generic-table/model/generic-table.model';
import { InventoryAdjustStockViewModel } from '@shared/models/view/inventory-adjust-stock.view';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { SelectedAdjustItemsComponent } from '../selected-adjust-items/selected-adjust-items.component';
import { SelectionModel } from '@angular/cdk/collections';

@Component({
  selector: 'app-adjust-items-list',
  templateUrl: './adjust-items-list.component.html',
  styleUrl: './adjust-items-list.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryAdjustStock" }, AdjustStockItemListHelper]
})
export class AdjustItemsListComponent extends BaseComponent implements OnInit, AfterViewInit  {

  @ViewChild('selectedAdjustItems') selectedAdjustItems:SelectedAdjustItemsComponent

  public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public filterConfigSearch: Array<IFilterConfig> = [];
	public _triggerSearch$: Subject<void> = new Subject();
	public showActiveItemsControl: FormControl<boolean | null> = new FormControl(false);
	public resetBtnFilter = { value: false };
  public tabName: string;
  public tabSentence: Observable<string>;
  public filtersComboList$: Observable<Array<IFiltersComboConfig>> = timer(0).pipe(
		switchMap(() => this._adjustStockListHelper.getComboFilter())
	);
  public columns: ITableColumn<InventoryAdjustStockViewModel>[] = [];
  public modifiedColumns: ITableColumn<InventoryAdjustStockViewModel>[] = [];
  public balanceTableColumns: any[] = []; 
	public isLoading: boolean = false;
	public statusEnum = StatusEnum;
	public stockBalanceItemList: InventoryAdjustStockViewModel[] = [];
  public totalItems: number;
  public selectedRows : any[] = [];
  public showTable:boolean = true;
  public showSelectedReceiveList: boolean = false;
  public selectedItemsCount: number = 0;
  public adjustReasonControl = new FormControl("", Validators.required);
  public currentStockId: number;
  public isListLoading: boolean = false;
  public rowSelectionFormatter: ITableRowSelectionFormatter = {};
  public rowResourceSelection: SelectionModel<InventoryAdjustStockViewModel> = new SelectionModel<InventoryAdjustStockViewModel>(
		true,
		[],
		false,
		(o1, o2) => o1.inventory_item_id === o2.inventory_item_id
	);

  constructor(
    private _adjustStockListHelper: AdjustStockItemListHelper,
    private _route: ActivatedRoute,
    private _router: Router,
    private _translocoService: TranslocoService,
    private breadcrumbV2: BreadcrumbV2Helper,
		private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
    private matDialog: MatDialog,
		private cdr: ChangeDetectorRef,
    private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
  ) {
		super();
    this._setFilterConfigSearch();
	}

  ngOnInit(): void {
       this.listenStockChanges();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
			this.setTableConfig();
      this.getAdjustStockList();
		}, TABLE_LOAD_DELAY);
  }

  private listenStockChanges(){
        this.stockOverviewWrapperServices.currentStockSelected$.subscribe(res => {
                  if(res){
                    this.currentStockId = res;
                    this.getAdjustStockList();
                  }
        })
  }


	private setTableConfig(): void {
		this.columns = [
			// {
			// 	columnLabel: this._translocoService.selectTranslate("#", {}, "inventoryAdjustStock"),
			// 	width:"20px",
			// 	fieldId: "rowIndex",
			// 	showExpand: true,
			// },
			{
				columnLabel: this._translocoService.selectTranslate("erp_no", {}, "inventoryAdjustStock"),
				valueFieldPath: ["erp_no"],
				fieldId: "erp_no",
        width:"100px",
        showExpand: true,
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_id", {}, "inventoryAdjustStock"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
        width:"100px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "inventoryAdjustStock"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
        width:"150px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "inventoryAdjustStock"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
        width:"120px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("DU", {}, "inventoryAdjustStock"),
				valueFieldPath: ["du"],
				fieldId: "DU",
        width:"100px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("location", {}, "inventoryAdjustStock"),
				valueFieldPath: ["location"],
				fieldId: "location",
        width:"120px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("batch_no", {}, "inventoryAdjustStock"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
        width:"120px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("remain_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remain_qty",
        width:"100px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("minmax_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["min_and_max_qty"],
				fieldId: "minmax_qty",
        width:"120px",
        // formatter(rowData: any, colDef: any) {
				// 	return "1,000 / 5,000";
				// }
			},
			{
				columnLabel: this._translocoService.selectTranslate("active_item", {}, "inventoryAdjustStock"),
				valueFieldPath: ["active_item"],
				fieldId: "active_item",
        width:"120px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("active_stock", {}, "inventoryAdjustStock"),
				valueFieldPath: ["is_adjust_stock"],
				fieldId: "active_stock",
        width:"120px",
			},
      // need the adjusted_qty and latest_update
			{
				columnLabel: this._translocoService.selectTranslate("adjusted_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["adjusted_qty"],
				fieldId: "adjusted_qty",
        width:"100px",
			},
			{
				columnLabel: this._translocoService.selectTranslate("latest_update", {}, "inventoryAdjustStock"),
				valueFieldPath: ["adjusted_date"],
				fieldId: "latest_update",
        width:"120px",
			},
		];

		this.modifiedColumns = this.columns;

		this.balanceTableColumns = [
			{
				columnLabel: this._translocoService.selectTranslate("", {}, "inventoryAdjustStock"),
				valueFieldPath: null,
				fieldId: "is_active",
				formatter: (rowData: any) => {
					return " ";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("batch_no", {}, "inventoryAdjustStock"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no"
			},
			{
				columnLabel: this._translocoService.selectTranslate("expire_date", {}, "inventoryAdjustStock"),
				valueFieldPath: ['expiry_date'],
				fieldId: "exp_date"
			},
			{
				columnLabel: this._translocoService.selectTranslate("remain_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["remaining_quantity"],
				fieldId: "remaining_qty",
			},
			{
				columnLabel: this._translocoService.selectTranslate("", {}, "inventoryAdjustStock"),
				valueFieldPath: null,
				fieldId: "id",
				formatter: (rowData: any) => {
					return " ";
				}
			}
		]
	}

  public getAllRowsSelected(data: any){
    this.selectedRows = data;
  }

  public getChipSetForBatch(batchNo:any[]):IChipSet[]{
      const mappedData = batchNo.map((item:any)=>{
        return {
          id:item.batch_no,
          value: item.batch_no
        }
      })
     return mappedData
  }

  // public addCol (){
	// this.showTable = false;
	// this.columns.push({
	// 	columnLabel: this._translocoService.selectTranslate("aa", {}, "inventoryAdjustStock"),
	// 	valueFieldPath: ["aa"],
	// 	fieldId: "aa",
	// });
	// this.modifiedColumns = this.columns;
	// this.cdr.markForCheck();
	//   setTimeout(() => {
	// 	  this.showTable = true;
	//   }, TABLE_LOAD_DELAY);
  // }

  public sendSelectedcolumns (){
	this.showSelectedReceiveList = true;
  this.selectedAdjustItems.totalItems = this.selectedItemsCount;
  this.selectedItemsCount= this.selectedRows.length;
  
  }

  public onBack(){
	this.showSelectedReceiveList = false;
  this.getAdjustStockList();
  this.selectedAdjustItems.adjustStockQtyForm.reset();
  this.selectedAdjustItems.adjustStockQtyFormArray.reset();
  this.selectedAdjustItems.adjustStockQtyFormArray.clear();
  this.selectedAdjustItems.adjustStockRequestList.reset();
  this.adjustReasonControl.reset();
  }

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
	}

  public showActiveItemToggle() {
    if (this.showActiveItemsControl.value) {
			this._pageConfig.active_item = 1;
		} else {
			delete this._pageConfig.active_item;
		}
    this._pageConfig.page_no = 1;

    this.getAdjustStockList();
  }

  public handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this.getAdjustStockList();
	}

  public getAdjustStockList(){
    if(!this.currentStockId){
      return;
    }
    this.isListLoading = true;
      this._pageConfig['stock_id'] = this.currentStockId;
      this.stockOverviewWrapperServices.getAdjustStockList(this._pageConfig).subscribe({
        next: response => {
          if(response.content?.length > 0){
            this.stockBalanceItemList = response.content.map(stock => InventoryAdjustStockViewModel.mapFromHttpModel(stock)) ?? [];
          }else {
            this.stockBalanceItemList = [];
          }
					this.totalItems = response.total_elements ?? 0;
          this.setRowSelectionFormatter();
				},
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
        complete: ()=> this.isListLoading = false
      })
  }

  public _setFilterConfigSearch(): void {
		this.filterConfigSearch = this._adjustStockListHelper.getFilterConfigSearch();
	}

  public _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	public pageFilterReset(event: any): void {
    this.showActiveItemsControl.setValue(null);
	}

  public handleComboFilters(filtersData: any){
    const selectedInventoryItem:number[] = [];
    const selectedStatus: number[] = [];
    filtersData.inventory_type.forEach((element:any) => {
      if(element.checked){
        selectedInventoryItem.push(element.value)
      }
    });
    filtersData.is_active_in_stock.forEach((element:any) => {
      if(element.checked){
        selectedStatus.push(element.value)
      }
    })
    this._pageConfig['inventory_type'] = selectedInventoryItem;
    if(selectedStatus.length === 1){
      this._pageConfig['is_active_in_stock'] = Number(selectedStatus)
    }else {
      delete this._pageConfig['is_active_in_stock'];
    }
    if(selectedInventoryItem.length === 0){
      delete this._pageConfig['inventory_type']
    }
		this.getAdjustStockList();
    
  }

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("adjust_stock", {}, "inventoryAdjustStock"),
			items: [
			
			]
		});
	}

  public openHistoryLogModel(){
    this.matDialog
			.open(AdjustStockHistoryListComponent, {
				width: MODAL_WIDTH,
				autoFocus: false
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((result: any) => {});
  }

  public onClickApplyandUpdate() {
    if(this.selectedAdjustItems.onSubmitAdjustStockForm()){
      return
    }    
    this.matDialog
      .open(DeleteInputDialogWrapperComponent, {
        autoFocus: false,
        width: DIALOG_WIDTH,
        data: {
          title: this._translocoService.selectTranslate("confirm_adjust_stock", {}, "inventoryAdjustStock"),
          description: this._translocoService.selectTranslate("confirm_adjust_desc", {}, "inventoryAdjustStock"),
          icon: "verify-check",
          iconStatus: "success",
          reasonLabel: this._translocoService.selectTranslate("adjust_note", {}, "inventoryAdjustStock"),
          reasonControl: this.adjustReasonControl,
          deleteActionCallback: () => this.onAdjustStockCallback(),
          successMessage: this._translocoService.translate("confirm_adjust_success_msg", {}, "inventoryAdjustStock"),         
          closeBtnText: this._translocoService.translate("back", {}, "inventoryAdjustStock"),
          cancelButtonConfig: {
            cancelBtnColor:"cyan",
            cancelBtnText: this._translocoService.translate("apply_update", {}, "inventoryAdjustStock"),
            showCancelBtnIcon: true
          }
        }
      })
      .afterClosed()
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: (response: boolean) => {
              if(response){
                this.showSelectedReceiveList = false;
                this.getAdjustStockList();
                this.selectedAdjustItems.adjustStockQtyForm.reset();
                this.selectedAdjustItems.adjustStockQtyFormArray.reset();
                this.selectedAdjustItems.adjustStockQtyFormArray.clear();
                this.selectedAdjustItems.adjustStockRequestList.reset();
                this.adjustReasonControl.reset();
              }
        }
      });	
}

private onAdjustStockCallback() {
  let payload:any = this.selectedAdjustItems.stockFormData.value.map(item => {
    delete item.is_active
    item.adjust_note = this.adjustReasonControl.value;
    if(!item.is_batch){
      item.batch_list = item.batch_list?.filter(batch => !batch.isNewBatch)
        item.batch_list?.forEach(batch => {
          batch['actual_qty'] = 0
          batch['exp_date'] = parseDate(batch['exp_date'] ?? '','YYYY-MM-DD', 'DD-MM-YYYY')
          delete batch.isNewBatch
          delete batch.remaining_qty
        })
    }else {
      item.actual_qty = 0
     
      item.batch_list?.forEach(batch => {
        batch['exp_date'] = parseDate(batch['exp_date'] ?? '','YYYY-MM-DD', 'DD-MM-YYYY')
        delete batch.isNewBatch
        delete batch.remaining_qty
      })
    }
    return item
  })
  payload = {adjust_stock_request_list: payload}
  return this.stockOverviewWrapperServices.createAdjustStockList(payload);
}

private setRowSelectionFormatter() {
  this.rowSelectionFormatter = {
    disabled: (rowData: InventoryAdjustStockViewModel) => {
      return rowData.batch_no.length === 0 
    },
    hideCheckbox(rowData:InventoryAdjustStockViewModel, index) {
      return rowData.is_adjusted
    },
  };
  const adjustedStock = this.stockBalanceItemList.filter(item => item.is_adjusted);
  this.rowResourceSelection.select(...adjustedStock);
}

}
