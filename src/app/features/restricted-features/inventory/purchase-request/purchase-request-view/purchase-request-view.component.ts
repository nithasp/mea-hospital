import { Component, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DIALOG_WIDTH, PAGE_SIZE_SM, PDF_MIME_TYPE, TABLE_LOAD_DELAY, XLSX_MIME_TYPE } from '@shared/constants/utility';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { FormControl, Validators } from '@angular/forms';
import { finalize, forkJoin, of } from 'rxjs';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { PageEvent } from '@angular/material/paginator';
import { InventoryPriorityEnum, InventoryPRListTypeEnum, PRItemFreshnessEnum, PRStatusEnum } from '@shared/enums/inventory.enum';
import { InventoryPurchaseRequestWrapperService } from '@shared/services/local-services/wrapper/inventory-purchase-request-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { InventoryPurchaseRequestViewModel } from '@shared/models/view/inventory-purchase-request.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import saveAs from 'file-saver';
import { InventoryMasterOtherSetupWrapperService } from '@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service';

@Component({
  selector: 'app-purchase-request-view',
  templateUrl: './purchase-request-view.component.html',
  styleUrl: './purchase-request-view.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }]

})
export class PurchaseRequestViewComponent extends BaseComponent {

	@ViewChild("idTemplate") idTemplate!: TemplateRef<any>;
	@ViewChild("prNoteTemplate") prNoteTemplate!: TemplateRef<any>;
	@ViewChild("vatPercentTemplate") vatPercentTemplate!: TemplateRef<any>;
  @ViewChild("itemIdNameTemplate") itemIdNameTemplate!: TemplateRef<any>;
  @ViewChild("vendorIdNameTemplate") vendorIdNameTemplate!: TemplateRef<any>;
  
  

  public isLoading: boolean = false;
	public selectedStock: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
  public statusEnum = StatusEnum;
  public cancelReasonControl = new FormControl("", Validators.required);
  public columns: any[] = [];
  public newItemColumns: any[] = [];
  public purchaseRequestItemConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
  public purchaseRequestItemList: Array<any> = [];
  public prId: number;
  public listingType: string;
  public PRListEnum = InventoryPRListTypeEnum;
  public prData : InventoryPurchaseRequestViewModel;
  public priority = InventoryPriorityEnum;
  public prItemFreshnessEnum = PRItemFreshnessEnum;
  public prStatus = PRStatusEnum;
  public vatPercent : number;
  public isSending: boolean = false;

  public itemControl = new FormControl<string | null>(null);

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
    private headerStockStateService: InventoryHeaderStockStateService,
    private inventoryPurchaseRequestWrapperService: InventoryPurchaseRequestWrapperService,
    private inventoryOtherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
  ) {
    super()
  }


  ngOnInit(): void {

    this.prId = this.route.snapshot.params["purchaseRequestItemId"];
    this.listingType = this.route.snapshot.queryParams["listingType"];
    this.getEnumData();
    this.loadData();
    this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
			this.selectedStock = res ?? ({} as any);
			
		});
    this.getVatPercent();
  }

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}


  public itemOptions: IRadio[] = [
		{
			label$: this.translocoService.selectTranslate("existing_item", {}, "inventoryPurchaseRequest"),
			value: 1,
		},
		{
			label$: this.translocoService.selectTranslate("new_item", {}, "inventoryPurchaseRequest"),
			value: 2,
		}
	];


  public getEnumData(){
    forkJoin([
      this.sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.PURCHASE_REQUEST_ITEM_FRESHNESS})
    ])
    .pipe(
      this.pickFirstOrUntil(),
    )
    .subscribe({
      next: ([res]) => {
        this.itemOptions = res;
      }
    })
  }


  public loadData() {
    this.isLoading = true;
    this.inventoryPurchaseRequestWrapperService.getPurchaseRequestById(this.prId)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    )
    .subscribe({
      next: res => {
        this.prData = res;
        if(this.prData?.item_type_name === this.prItemFreshnessEnum.EXISTING_ITEM ){
          this.itemControl.setValue(this.prItemFreshnessEnum.EXISTING_ITEM);
        }else{
          this.itemControl.setValue(this.prItemFreshnessEnum.NEW_ITEM);
        }

        this.itemOptions.forEach(item => {
          if(item.value === this.itemControl.value){
            item.isDisabled = false;
          }else{
            item.isDisabled = true;
          }
        })
      },
      error: err => {
        this.backToList();
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })
  }

  public downloadFile(){
    let mimeType = XLSX_MIME_TYPE;
    if(this.prData?.pr_document_type == 'pdf'){
      mimeType = PDF_MIME_TYPE
    }
    this.sharedWrapperService
      .downloadBucketFile(mimeType, `bucket/${this.prData?.pr_document}`)
      .subscribe({
        next: res => {
          const blob = new Blob([res], { type: mimeType });
          saveAs(blob, this.prData?.pr_document_detail?.original_file_name);
        }
      });
  }

  

  public openCancelPR(){
    this.matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("confirm_cancel_pr", {}, "inventoryPurchaseRequest"),
					description: this.translocoService.selectTranslate("cancel_pr_desc", {}, "inventoryPurchaseRequest"),
          icon: "help",
					reasonControl: this.cancelReasonControl,
					deleteActionCallback: () => this.onCancelPRCallback(),
					successMessage: this.translocoService.translate("cancel_msg", {}, "inventoryPurchaseRequest"),
					cancelButtonConfig: {
						cancelBtnText: this.translocoService.translate("cancel_pr", {}, "inventoryPurchaseRequest"),
						showCancelBtnIcon: true
					}
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          if(response){
            this.headerStockStateService.trigerTabItemCountRefresh(true);
            this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/complete`]);
          }

          this.cancelReasonControl = new FormControl(null, [Validators.required]);
				}
        
			});
  }

  public onCancelPRCallback(){
    const payload = {
			cancel_note: this.cancelReasonControl.value?.toString()!,
      id: this.prId
		};

    return this.inventoryPurchaseRequestWrapperService.cancelPurchaseRequest(payload);
  }

  public sendPr(){
    this.isSending = true;
    this.inventoryPurchaseRequestWrapperService.sendPurchaseRequest(this.prId)
    .pipe(this.pickFirstOrUntil(), finalize(() => {this.isSending = false}))
    .subscribe({
      next: res => {
        const sentMsg = this.translocoService.translate('sent_msg', {}, "inventoryPurchaseRequest")
        this.utilityService.showSnackBarCloseLabel(sentMsg);
        this.loadData();
      },
      error: err => {
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })
  }

  

  public getVatPercent(){
    const filters = {
      type: "vat_charge",
      module: "inventory"
    }
    return this.inventoryOtherSetupWrapperService.getSettingData(filters)
    .pipe(this.pickFirstOrUntil())
    .subscribe({
      next : res => {
        this.vatPercent = res?.value_number;
      }
    })
  }

  public editPr(){
    this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/edit/${this.prId}`]);
  }

  public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.purchaseRequestItemConfig, data);
	}

  public backToList() {
    this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}`])
  }

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_item_name", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "inventory_item_id",
				cellTemplate: this.itemIdNameTemplate,
			},
      {
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["inventory_type", "name"],
				fieldId: "inventory_type",
			},
      {
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
			},
      {
				columnLabel: this.translocoService.selectTranslate("unit", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["unit_du", "unit_english"],
				fieldId: "unit",
			},
      {
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["inventory_item_info", "remaining_qty"],
				fieldId: "remaining_qty",
			},
      {
				columnLabel: this.translocoService.selectTranslate("outstand_po", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["inventory_item_info","outstanding_po_qty"],
				fieldId: "outstand_po",
			},
      {
				columnLabel: this.translocoService.selectTranslate("outstand_pr", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["inventory_item_info","outstanding_pr_qty"],
				fieldId: "outstand_pr",
			},
      {
				columnLabel: this.translocoService.selectTranslate("reorder_max_level", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "reorder_max",
        formatter(rowData: any, colDef: any) {
					return `${rowData?.inventory_item_info?.reorder_stock_level ?? '-'} / ${rowData?.inventory_item_info?.max_stock_level ?? '-'}`
				}
			},
      {
				columnLabel: this.translocoService.selectTranslate("last_price", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "price",
        formatter(rowData: any, colDef: any) {
					return rowData?.inventory_item_info?.last_price ? rowData?.inventory_item_info?.last_price ?? '-' : rowData?.unit_price ?? null
				}

			},
      {
				columnLabel: this.translocoService.selectTranslate("latest_po_no_date", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "latest_po_date",
        formatter(rowData: any, colDef: any) {
					return `${rowData?.inventory_item_info?.po_number ?? '-'}/ ${rowData?.inventory_item_info?.po_date ?? '-'}`
				}
        
			},
      {
				columnLabel: this.translocoService.selectTranslate("erp_group_id", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["inventory_item_info","erp_item_group_id"],
				fieldId: "erp_group_id",
			},
      {
				columnLabel: this.translocoService.selectTranslate("vendor_id_vendor_name", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "vendor_id_name",
				cellTemplate: this.vendorIdNameTemplate,
			},
      {
				columnLabel: this.translocoService.selectTranslate("vat_type", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ['vat_type', "name"],
				fieldId: "vat_type",
			},
      {
				columnLabel: this.translocoService.selectTranslate("vat_percent", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "vat_percent",
        cellTemplate: this.vatPercentTemplate,
			},
      {
				columnLabel: this.translocoService.selectTranslate("pr_note", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "pr_note",
        cellTemplate: this.prNoteTemplate,
			},
		];

    this.newItemColumns = this.columns.filter(
			item => item.fieldId !== "erp_group_id" &&
      item.fieldId !== "latest_po_date" &&
      item.fieldId !== "reorder_max" && 
      item.fieldId !== "remaining_qty" && 
      item.fieldId !== "outstand_po" &&
      item.fieldId !== "outstand_pr" && 
      item.fieldId !== "reorder_max_level"
		).map(item => {

      let newItem = {...item};
      if(newItem.fieldId == "inventory_item_id") {
        newItem.columnLabel = this.translocoService.selectTranslate("item_name", {}, "inventoryPurchaseRequest")
      }else if(newItem.fieldId == "vendor_id_name"){
        newItem.columnLabel = this.translocoService.selectTranslate("vendor_name", {}, "inventoryPurchaseRequest")
      }
      else if(newItem.fieldId == "price"){
        newItem.columnLabel = this.translocoService.selectTranslate("price", {}, "inventoryPurchaseRequest")
      }
      return newItem;
    });
	}

  

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("purchase_request", {}, "inventoryPurchaseRequest"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryPurchaseRequest"),
					url: `/${MAIN_MENU_ROUTES.inventory}`
				},
				{
					label: this.translocoService.selectTranslate("purchase_request", {}, "inventoryPurchaseRequest"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}`
				},
				{
					label: this.translocoService.selectTranslate("purchase_request_details", {}, "inventoryPurchaseRequest"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/view`
				}
			]
		});
	}

  
}
