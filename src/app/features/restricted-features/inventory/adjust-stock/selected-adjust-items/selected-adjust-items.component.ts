import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { Subject, of } from 'rxjs';
import { MatDialog } from "@angular/material/dialog";
import { DeleteInputDialogWrapperComponent } from '@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component';
import { InventoryAdjustBatchForm, InventoryAdjustStockForm,AdjustStockRequestList , InventoryAdjustStockFormModel } from '@shared/models/forms/inventory-adjust-stock.form';
import { InventoryAdjustStockViewModel } from '@shared/models/view/inventory-adjust-stock.view';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { addDuration, getCurrentDateTime } from '@shared/functions';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { NUMBER_WITHOUT_DECIMAL_REGEXP } from '@shared/constants/regexp';
import { nonEqualValidator } from '@shared/validators/number-validators';
import { addDays } from 'date-fns';

@Component({
  selector: 'app-selected-adjust-items',
  templateUrl: './selected-adjust-items.component.html',
  styleUrl: './selected-adjust-items.component.scss'
})
export class SelectedAdjustItemsComponent extends BaseComponent implements OnInit,AfterViewInit {
  @Input() selectedData: any;
  public columns: ITableColumn<InventoryAdjustStockViewModel>[] = [];
  public modifiedColumns: any[] = [];
  public balanceTableColumns: any[] = []; 
	public isLoading: boolean = false;
	public statusEnum = StatusEnum;
  public adjustStockQtyForm: FormGroup<InventoryAdjustStockForm>;
  public adjustStockQtyFormArray: FormArray<FormGroup<InventoryAdjustStockForm>>;
  public adjustStockRequestList : FormGroup<AdjustStockRequestList>;
	public stockBalanceItemList: InventoryAdjustStockViewModel[] = [];
  public totalItems: number;
  public selectedRows : any[] = [];
  public _triggerSearch$: Subject<void> = new Subject();
  public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

  public committeeTeamForm: FormGroup<any> = new FormGroup(
		new Array<any>()
	);
  public form: FormGroup;
  public todayDate = getCurrentDateTime("YYYY-MM-DD");


  constructor(
    private _route: ActivatedRoute,
    private _router: Router,
    private _translocoService: TranslocoService,
		private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
  ) {
		super();
	}

  ngOnInit(): void {
    this.stockBalanceItemList = this.selectedData
    this.initializeForm();
    this.form = this.fb.group({ balanceStocks: this.fb.array([]) });
    this.form.markAllAsTouched();
    this.todayDate = addDuration(this.todayDate, 1, 'day').format('YYYY-MM-DD');
	}

  ngAfterViewInit(): void {
    setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
  }

  public initializeForm() {
		this.adjustStockQtyForm = this.fb.group<InventoryAdjustStockForm>(new InventoryAdjustStockForm());
    this.adjustStockRequestList = this.fb.group<AdjustStockRequestList> (new AdjustStockRequestList());
    this.stockBalanceItemList.forEach(stockData => {
          const newStockForm = this.fb.group<InventoryAdjustStockForm>(new InventoryAdjustStockForm());
          newStockForm.patchValue({
            id : stockData.id,
            inventory_item_info : stockData.inventory_item_id,
            stock_id : this.stockOverviewWrapperServices.currentStockSelected$.getValue(),
            actual_qty : stockData.actual_qty,
            is_batch : Boolean(stockData.is_batch_level),
            is_active : stockData.is_active,
            remaining_qty: stockData.remaining_qty
          });

          stockData.batch_no.forEach(batchData => {
            const newBatchFrom = this.fb.group<InventoryAdjustBatchForm>(new InventoryAdjustBatchForm());
            newBatchFrom.patchValue({
              batch_no: batchData.batch_no,
              exp_date: batchData.exp_date,
              remaining_qty: batchData.remaining_qty.toString(),
              actual_qty: 0,
              isNewBatch: false

            })
            newStockForm.controls.batch_list.push(newBatchFrom)
          });
          newStockForm.controls.actual_qty.addValidators(
            nonEqualValidator(newStockForm.controls.remaining_qty.value ?? 0))
            newStockForm.controls.actual_qty.updateValueAndValidity()
          if(!stockData.is_batch_level){
            newStockForm.controls.batch_list.controls.forEach(batchControl => {
              batchControl.controls.actual_qty.disable()
            })
          }else {
            newStockForm.controls.actual_qty.setValue(0)
            newStockForm.controls.actual_qty.disable()

          }
          this.adjustStockRequestList.controls.adjust_stock_request_list.push(newStockForm)
    })
	}

  get stockFormData():FormArray<FormGroup<InventoryAdjustStockForm>>{
   return this.adjustStockRequestList.controls.adjust_stock_request_list;
  }

	get formValues() {
		return this.stockFormData.getRawValue();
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
        showExpand: true,
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_id", {}, "inventoryAdjustStock"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "inventoryAdjustStock"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
			},
			{
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "inventoryAdjustStock"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
			},
			{
				columnLabel: this._translocoService.selectTranslate("DU", {}, "inventoryAdjustStock"),
				valueFieldPath: ["du"],
				fieldId: "DU",
			},
			{
				columnLabel: this._translocoService.selectTranslate("location", {}, "inventoryAdjustStock"),
				valueFieldPath: ["location"],
				fieldId: "location",
			},
			{
				columnLabel: this._translocoService.selectTranslate("batch_no", {}, "inventoryAdjustStock"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
			},
			{
				columnLabel: this._translocoService.selectTranslate("remain_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remain_qty",
			},
			{
				columnLabel: this._translocoService.selectTranslate("minmax_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["min_and_max_qty"],
				fieldId: "minmax_qty",
			},
			{
				columnLabel: this._translocoService.selectTranslate("active_item", {}, "inventoryAdjustStock"),
				valueFieldPath: ["active_item"],
				fieldId: "active_item",
			},
			{
				columnLabel: this._translocoService.selectTranslate("active_stock", {}, "inventoryAdjustStock"),
				valueFieldPath: ["active_item"],
				fieldId: "active_stock",
			},
      {
				columnLabel: this._translocoService.selectTranslate("actual_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["actual_qty"],
				fieldId: "actual_qty",
			},
      {
				columnLabel: this._translocoService.selectTranslate("", {}, "inventoryAdjustStock"),
				valueFieldPath: ["is_batch_level"],
				fieldId: "is_batch_level",
			},
			{
				columnLabel: this._translocoService.selectTranslate("adjusted_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ["is_adjust_stock"],
				fieldId: "adjusted_qty",
			}
			
		];

		this.modifiedColumns = this.columns;

		this.balanceTableColumns = [
			{
				columnLabel: this._translocoService.selectTranslate("", {}, "inventoryAdjustStock"),
				valueFieldPath: null,
				fieldId: "is_active",
				formatter: (rowData: any) => {
					return " ";
				},
        width:"680px",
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
				fieldId: "remaining_qty",
        width:"120px",
			},

			{
				columnLabel: this._translocoService.selectTranslate("expiry_date", {}, "inventoryAdjustStock"),
				valueFieldPath: ['expiry_date'],
				fieldId: "expiry_date",
        width:"270px",
			},
      {
				columnLabel: this._translocoService.selectTranslate("actual_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ['actual_qty'],
				fieldId: "actual_qty",
        width:"220px",
			},
      {
				columnLabel: this._translocoService.selectTranslate("adjusted_qty", {}, "inventoryAdjustStock"),
				valueFieldPath: ['adjusted_qty'],
				fieldId: "adjusted_qty",
        width:"120px",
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

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

  // Form Table

  public addRow(index:number) {
    const newBatchFrom = this.fb.group<InventoryAdjustBatchForm>(new InventoryAdjustBatchForm());
    newBatchFrom.controls.isNewBatch.setValue(true);
    this.stockFormData.at(index).controls.batch_list.push(newBatchFrom);
	}

	public removeRow(index: number,  batchIndex: number) {
		this.stockFormData.at(index).controls.batch_list.removeAt(batchIndex);
	}


  onSubmit(): void {
    this.committeeTeamForm.markAllAsTouched();
  }

  onBatchToggle(index:number){
    if(!this.stockFormData.at(index).controls.is_batch.value){
      this.stockFormData.at(index).controls.batch_list.controls.forEach(item => {
        item.controls.actual_qty.disable()
      })
      this.stockFormData.at(index).controls.actual_qty.enable();
      if(this.stockFormData.at(index).controls.remaining_qty.value){
        this.stockFormData.at(index).controls.actual_qty.addValidators(
          nonEqualValidator(this.stockFormData.at(index).controls.remaining_qty.value ?? 0))
          this.stockFormData.at(index).controls.actual_qty.updateValueAndValidity()
      }
    }else {
        
      this.stockFormData.at(index).controls.batch_list.controls.forEach(item => {
        if(typeof this.stockFormData.at(index).controls.remaining_qty.value === 'number'){
          if(Number(this.stockFormData.at(index).controls.remaining_qty.value) > 0){
          item.controls.actual_qty.addValidators(
            nonEqualValidator(Number(item.controls.remaining_qty.value)))
            item.controls.actual_qty.updateValueAndValidity()
          }
        }
        item.controls.actual_qty.enable()

      })
      this.stockFormData.at(index).controls.actual_qty.disable();
    }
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

  public onSubmitAdjustStockForm(){
    this.stockFormData.controls.find(item => item.invalid)?.markAllAsTouched();
    this.utilityService.scrollToError();
    console.log(this.stockFormData);
    return this.stockFormData.controls.find(item => item.invalid)?.invalid;
  }

  public getAdjustQtyByBatch(actualQty:number | null , remainingQty: number | string | null): number | null{
    if( remainingQty && actualQty){
      remainingQty = Number(remainingQty)
      actualQty = Number(actualQty)
      return  actualQty - remainingQty;
    }else if(actualQty){
      return  actualQty;
    }
    return null;
  }
}
