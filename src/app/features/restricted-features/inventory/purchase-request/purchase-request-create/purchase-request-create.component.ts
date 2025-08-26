import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	EXCEL_MIME_TYPE,
	MODAL_HEIGHT_SM,
	MODAL_WIDTH_MD,
	PDF_MIME_TYPE,
	TABLE_LOAD_DELAY,
	TEXT_AREA_MAX_CHARS,
	XLSX_MIME_TYPE
} from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	InventoryPurchaseRequestForm,
	InventoryPurchaseRequestFormModel,
	PurchaseRequestItemForm,
  PurchaseRequestItemFormModel
} from "@shared/models/forms/inventory-purchase-request.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { filter, finalize, forkJoin, of } from "rxjs";
import { FavoritesDialogComponent } from "../favorites-dialog/favorites-dialog.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MatDialog } from "@angular/material/dialog";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ConfirmDialogComponent } from "../confirm-dialog/confirm-dialog.component";
import { PrFavoriteViewModel } from "@shared/models/view/pr-favorite.view";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { InventoryPriorityEnum, PRItemFreshnessEnum, PRStatusEnum, PRTypeEnum } from "@shared/enums/inventory.enum";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { isNullOrUndefined } from "@shared/functions";
import { InventoryPurchaseRequestPayload } from "@shared/models/payload/inventory-purchase-request.payload";
import { InventoryPurchaseRequestWrapperService } from "@shared/services/local-services/wrapper/inventory-purchase-request-wrapper.service";
import { IInventoryItemsSupplierData } from "@shared/models/interfaces/http/IInventoryMasterInventoryItem";
import { InventoryMasterInventoryItemViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { InventoryPurchaseRequestViewModel } from "@shared/models/view/inventory-purchase-request.view";
import saveAs from "file-saver";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { VatTypeEnum } from "@shared/enums/vat-type.enum";
@Component({
	selector: "app-purchase-request-create",
	templateUrl: "./purchase-request-create.component.html",
	styleUrl: "./purchase-request-create.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }]
})
export class PurchaseRequestCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("inventoryItemTemplate") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("inventoryTypeTemplate") inventoryTypeTemplate!: TemplateRef<any>;
	@ViewChild("reqQtyTemplate") reqQtyTemplate!: TemplateRef<any>;
	@ViewChild("unitTemplate") unitTemplate!: TemplateRef<any>;
	@ViewChild("priceTemplate") priceTemplate!: TemplateRef<any>;
	@ViewChild("vendorTemplate") vendorTemplate!: TemplateRef<any>;
	@ViewChild("vatTemplate") vatTemplate!: TemplateRef<any>;
	@ViewChild("vatPercentTemplate") vatPercentTemplate!: TemplateRef<any>;
	@ViewChild("prNoteTemplate") prNoteTemplate!: TemplateRef<any>;
	@ViewChild("deleteTemplate") deleteTemplate!: TemplateRef<any>;

	public purchaseRequestForm: FormGroup<InventoryPurchaseRequestForm>;
	public selectedStock: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public isLoading = false;
  public isEnumLoading = false;
	public columns: any[] = [];
	public newItemColumns: any[] = [];
	public inventoryTypeOptions: Array<AutoCompleteOption<any>>;
	public vatTypeOptions: Array<AutoCompleteOption<any>>;
  public prStatusOptions: Array<AutoCompleteOption<any>>;
  public existingItemId: number;
  public newItemId : number;
	public isEditMode: boolean = false;
	public stockId: number | null;
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public readonly acceptedFileTypes: Array<string> = [PDF_MIME_TYPE, EXCEL_MIME_TYPE, XLSX_MIME_TYPE];
	public statusEnum = StatusEnum;
	public uploadDocumentEnum = UploadDocumentEnum;
  public prItemFreshnessEnum = PRItemFreshnessEnum;
  public prTypeEnum = PRTypeEnum;
  public vatPercent : number;
	public inventoryItemInfoFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name"
	};

  public unitDuFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
	};
	public currentItemType: string = this.prItemFreshnessEnum.EXISTING_ITEM;
  public prId : number;
  public prData : InventoryPurchaseRequestViewModel;
  public prStatus = PRStatusEnum;
  public priority = InventoryPriorityEnum;
  public isTableLoading = false;
  public isSaving = false;
  public cancelReasonControl = new FormControl("", Validators.required);


	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private router: Router,
		private route: ActivatedRoute,
		private headerStockStateService: InventoryHeaderStockStateService,
		private inventoryMasterWrapperInventoryItemService: InventoryMasterInventoryItemWrapperServices,
    private inventoryOtherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
    private inventoryPurchaseRequestWrapperService: InventoryPurchaseRequestWrapperService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	public itemOptions: IRadio[] = [
		{
			label$: this.translocoService.selectTranslate("existing_item", {}, "inventoryPurchaseRequest"),
			value: 1
		},
		{
			label$: this.translocoService.selectTranslate("new_item", {}, "inventoryPurchaseRequest"),
			value: 2
		}
	];

	public prTypeOptions: Array<AutoCompleteOption<any>> = [];

	public priorityOptions: IRadio[] = [];

	get rowsData(): FormArray {
		return this.purchaseRequestForm.get("purchase_request_item") as FormArray;
	}

  get rowsDataLength(): number {
    return (this.purchaseRequestForm.get("purchase_request_item") as FormArray).length;
  }

	get formValues() {
		return this.rowsData.getRawValue();
	}

	ngOnInit(): void {
		this.isEditMode = this.router.url.includes("edit") && this.route.snapshot.params["purchaseRequestItemId"];
    this.prId = this.route.snapshot.params["purchaseRequestItemId"];
		this.purchaseRequestForm = this.fb.group(new InventoryPurchaseRequestForm());
		this.getEnumData();
    if(this.isEditMode) this.getPrDetails();
		this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
			this.selectedStock = res ?? ({} as any);
			this.stockId = this.selectedStock?.id;
      this.purchaseRequestForm.controls.stock_id.setValue(this.stockId);
		});

    this.getVatPercent();

	}


	public setInitialFormValues() {
		this.purchaseRequestForm.controls.items_type.setValue(this.existingItemId);
    this.purchaseRequestForm.controls.items_type_name.setValue(this.prItemFreshnessEnum.EXISTING_ITEM);
		this.purchaseRequestForm.controls.pr_type.setValue(this.prTypeOptions.find(item => item.value === this.prTypeEnum.INQUIRY_TO_PURCHASE)?.id ?? null);
		this.purchaseRequestForm.controls.priority.setValue(this.priorityOptions.find(item => item.value === InventoryPriorityEnum.NORMAL)?.id ?? null);
    this.purchaseRequestForm.controls.priority_name.setValue(InventoryPriorityEnum.NORMAL);
		this.currentItemType = this.prItemFreshnessEnum.EXISTING_ITEM;
	}

	public addRow() {
		this.rowsData.markAllAsTouched();
		this.rowsData.push(this.fb.group<PurchaseRequestItemForm>(new PurchaseRequestItemForm()));
    this.setItemValidators();
	}


  public getPrDetails(){
    this.isLoading = true;
    this.inventoryPurchaseRequestWrapperService.getPurchaseRequestById(this.prId)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => {this.isLoading = false})
    )
    .subscribe({
      next: res => {
        this.prData = res;
        this.currentItemType = res?.item_type_name ?? this.prItemFreshnessEnum.EXISTING_ITEM;
				this.purchaseRequestForm = this.fb.group(new InventoryPurchaseRequestForm());
        this.purchaseRequestForm.controls.stock_id.setValue(this.stockId);
        this.purchaseRequestForm.patchValue(InventoryPurchaseRequestFormModel.mapFromViewModel(res));
        const data = res?.purchase_request_items?.map(item => {
          const purchaseRequestItemFormGroup = this.fb.group(new PurchaseRequestItemForm());
          purchaseRequestItemFormGroup.patchValue(PurchaseRequestItemFormModel.mapFromViewModel(item));
          return purchaseRequestItemFormGroup;
        }) ?? [];

        this.isTableLoading = true;
        setTimeout(() => {
          data.forEach((formGroup: FormGroup) => {
            this.rowsData.push(formGroup);
            this.setItemValidators();
          });
          this.isTableLoading = false;
          this.cdr.detectChanges();
        }, 1200)
        
      },
      error: err => {
        this.backToList();
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })
  }

	public backToList() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}`]);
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

  public openDeleteModal(imageId: number,) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.onDeleteImage(),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          if(response){
            this.purchaseRequestForm.controls.pr_document.setValue(null);
            this.prData.pr_document = 0;
          }
				}
			});
	}

  public onDeleteImage() {
    return this.inventoryPurchaseRequestWrapperService.deletePrImage(this.purchaseRequestForm.value.pr_document!);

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
    this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: "warning-circle",
					iconStatus: "yellow",
					confirmText: this.translocoService.translate("send", {}, "inventoryPurchaseRequest"),
					confirmColorBtn: "yellow",
					confirmIcon: "vector",
					title: this.translocoService.selectTranslate("send_pr_title", {}, "inventoryPurchaseRequest"),
					description: this.translocoService.selectTranslate("send_pr_description", {}, "inventoryPurchaseRequest"),
					deleteActionCallback: () => this.onSendPRCallback(),
					successMsg: this.translocoService.translate(
						"sent_msg",
						{},
						"inventoryPurchaseRequest"
					)
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          if(response){
            this.getPrDetails();
          }
				}
			});
  }

  public onSendPRCallback(){
    return this.inventoryPurchaseRequestWrapperService.sendPurchaseRequest(this.prId)
  }


	public getEnumData() {
    this.isEnumLoading = true;
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.VAT_TYPE }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PR_TYPE}),
      this.sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.PURCHASE_REQUEST_ITEM_FRESHNESS}),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PR_STATUS}),
      this.sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.INVENTORY_PRIORITY})
		])
			.pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isEnumLoading = false))
      )
			.subscribe({
				next: ([inventoryTypeOptions, vatTypeOptions, prTypeOptions, itemOptions, prStatusOptions, priorityOptions]) => {
					this.inventoryTypeOptions = inventoryTypeOptions;
					this.vatTypeOptions = vatTypeOptions;
          this.prTypeOptions = prTypeOptions;
          this.itemOptions = itemOptions;
          this.prStatusOptions = prStatusOptions;
          this.priorityOptions = priorityOptions;
          this.existingItemId = this.itemOptions.find(item => item.value === this.prItemFreshnessEnum.EXISTING_ITEM)?.id!;
          this.newItemId = this.itemOptions.find(item => item.value === this.prItemFreshnessEnum.NEW_ITEM)?.id!;
          this.setPriorityStatus();
          if(!this.isEditMode) this.setInitialFormValues();
          
				}
			});
	}

	public save() {
    if(this.purchaseRequestForm.invalid){
      this.purchaseRequestForm.markAllAsTouched();
      return;
    }
    const payload = InventoryPurchaseRequestPayload.mapFromFormModel(this.purchaseRequestForm.getRawValue() as InventoryPurchaseRequestFormModel);
    this.isSaving = true;
    this.inventoryPurchaseRequestWrapperService.createPurchaseRequest(payload).pipe(this.pickFirstOrUntil(), finalize(() => {this.isSaving = false})).subscribe({
      next: res => {
        const successMsg = this.translocoService.translate(payload.id ? 'updated_msg' : 'created_msg', {}, "inventoryPurchaseRequest")
        this.utilityService.showSnackBarCloseLabel(successMsg);
        this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/pending`]);
        !this.isEditMode ? this.headerStockStateService.trigerTabItemCountRefresh(true) : "";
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

  public unitDuListApi = (filters: ICommonFiltersV2 | any) => {
    if(isNullOrUndefined(filters.is_active)){
      filters.is_active = 1;
    }
    filters.module = "inventory";
    filters.type = 'dispense-unit'
    return this.sharedWrapperService.getUnitAutoCompeleteOptions(filters);
  }


  public setItemValidators(){
    const lastIndex = this.rowsData.length - 1;
    const lastFormGroup = this.rowsData.at(lastIndex) as FormGroup;

    if(this.purchaseRequestForm.value.items_type_name === this.prItemFreshnessEnum.EXISTING_ITEM){
      lastFormGroup.get('item_id')?.setValidators([Validators.required]);
      lastFormGroup.get('required_qty')?.setValidators([Validators.required, Validators.min(1)]);
      lastFormGroup.get('item_id')?.updateValueAndValidity();
      lastFormGroup.get('required_qty')?.updateValueAndValidity();
    }else{
      lastFormGroup.get('inventory_type_id')?.setValidators([Validators.required]);
      lastFormGroup.get('vat_type_id')?.setValidators([Validators.required]);
      lastFormGroup.get('inventory_type_id')?.updateValueAndValidity();
      lastFormGroup.get('vat_type_id')?.updateValueAndValidity();
    }
    
  }


  public vendorSelected(data: AutoCompleteOption<IInventoryItemsSupplierData>, index: number) {
    if(!data?.id){
      this.rowsData.at(index).get("vendor_name")?.setValue(null);
    }
    this.rowsData.at(index).get("selected_vendor_item")?.setValue(data?.data?.vendor_id ?? null);
  }

  public removeVendorData(index: number){
    this.rowsData.at(index).get("vendor_name")?.setValue(null);
    this.rowsData.at(index).get("selected_vendor_item")?.setValue(null);
  }

  public onItemNameValueChanged(data: AutoCompleteOption<InventoryMasterInventoryItemViewModel> ,index: number){
    this.rowsData.at(index).get("selected_item")?.setValue(data?.data ?? null);
    this.rowsData.at(index).patchValue({
      inventory_type_name : data?.data?.inventory_type?.name ?? null,
      price: data?.data?.last_price ?? null,
    })

    const maxQuantity = this.rowsData.at(index).get('selected_item')?.value?.max_stock_level ?? 0;
    const remainingQuantity = this.rowsData.at(index).get('selected_item')?.value?.remaining_qty ?? 0;
    if(!(!isNullOrUndefined(maxQuantity) && !isNullOrUndefined(remainingQuantity)) || remainingQuantity >= maxQuantity){
      this.rowsData.at(index).get('required_qty')?.setValue(null);
    }else {
      this.rowsData.at(index).get('required_qty')?.setValue(maxQuantity - remainingQuantity);
    }
    
    const isDuplicate = this.rowsData.controls.some((row, i) => {
      return i !== index && row.get("item_id")?.value === data?.id;
    });

    if(isDuplicate){
      this.rowsData.at(index).get('item_id')?.setErrors({custom: true});
    }else{
      this.rowsData.at(index).get('item_id')?.setErrors({custom: false});
      this.rowsData.at(index).get('item_id')?.updateValueAndValidity();
    }
  
    this.rowsData.at(index).get("is_reload")?.setValue(!this.rowsData.at(index).get('is_reload')!.value);
  }

  public updatePriority(value: string){
    this.purchaseRequestForm.controls.priority.setValue(this.priorityOptions.find(item => item.value === value)?.id!);
  }

  public setPriorityStatus(){
    this.priorityOptions.forEach(item => {
      if(item.value === InventoryPriorityEnum.NORMAL){
        item.status = "success"
      }else if(item.value === InventoryPriorityEnum.URGENT){
        item.status = "danger"
      }
        
    });
  }


	public fileProcessed(processedFile: { id: string; data: any }) {
    this.purchaseRequestForm.controls.pr_document.setValue(Number(processedFile?.id));
  }

  public fileRemoved(bucketId: string){
    this.purchaseRequestForm.controls.pr_document.reset();
  }

  public itemTypeChanged(value: string) {
    if(this.rowsData.length !== 0){
      this.matDialog.open(ConfirmDialogComponent, {
        autoFocus: false,
        width: DIALOG_WIDTH,
      })
      .afterClosed()
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: (response: boolean) => {
          if(response){
            this.currentItemType = value;
            this.purchaseRequestForm.controls.items_type.setValue(value === this.prItemFreshnessEnum.EXISTING_ITEM ? this.existingItemId : this.newItemId);
            this.rowsData.clear();
          }else{
            this.purchaseRequestForm.controls.items_type.setValue(value === this.prItemFreshnessEnum.EXISTING_ITEM ? this.newItemId : this.existingItemId);
            this.purchaseRequestForm.controls.items_type_name.setValue(value === this.prItemFreshnessEnum.EXISTING_ITEM ? this.prItemFreshnessEnum.NEW_ITEM : this.prItemFreshnessEnum.EXISTING_ITEM);
          }
        }
      });
    }else{
      this.currentItemType = value;
      this.purchaseRequestForm.controls.items_type.setValue(value === this.prItemFreshnessEnum.EXISTING_ITEM ? this.existingItemId : this.newItemId);

    }
  }

	public removeRow(index: number) {
		this.rowsData.removeAt(index);
	}

	public itemInfoApi = (filters: ICommonFiltersV2 | any) => {
		if (!this.stockId) {
			return of([]);
		}
		filters.stock_overview = this.stockId;
    filters.is_active = 1;
		return this.inventoryMasterWrapperInventoryItemService.getInventoryItemListAutocomplete(filters);
	};



	public openFavoritesDialog(): void {
		this.matDialog
			.open<FavoritesDialogComponent, any, PrFavoriteViewModel[] | undefined>(FavoritesDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_MD,
				height: MODAL_HEIGHT_SM,
				data: {
					id: null,
					isViewMode: false
				}
			})
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe({
				next: res => {
					for (const favoriteItem of res) {
						for (const purchaseRequestItem of favoriteItem.purchase_request_items) {
							this.addRow();
						}
					}
				},
				error: err => {
					return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	isExistingItem() {
		if (this.currentItemType === this.prItemFreshnessEnum.EXISTING_ITEM) {
			return true;
		}
		return false;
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
				width: "200px",
				cellTemplate: this.itemNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "inventory_type",
				cellTemplate: this.inventoryTypeTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				cellTemplate: this.reqQtyTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["unit"],
				fieldId: "unit",
				cellTemplate: this.unitTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "remaining_qty",
        formatter: (row: FormGroup<PurchaseRequestItemForm>) => {
					return `${row.controls.selected_item?.value?.remaining_qty ?? '-'}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("outstand_po", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "outstand_po",
        formatter: (row: FormGroup<PurchaseRequestItemForm>) => {
					return `${row.controls.selected_item?.value?.outstanding_po_qty ?? '-'}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("outstand_pr", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "outstand_pr",
        formatter: (row: FormGroup<PurchaseRequestItemForm>) => {
          return `${row.controls.selected_item?.value?.outstanding_pr_qty ?? '-'}`;

				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("reorder_max_level", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "reorder_max",
				formatter: (row: FormGroup<PurchaseRequestItemForm>) => {
					return `${row.controls.selected_item?.value?.reorder_stock_level ?? '-'} / ${row.controls.selected_item?.value?.max_stock_level ?? '-'}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("last_price", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "price",
				cellTemplate: this.priceTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("latest_po_no_date", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "latest_po_date",
				formatter: (row: FormGroup<PurchaseRequestItemForm>) => {
          return `${row.controls.selected_item?.value?.po_number ?? '-'} / ${row.controls.selected_item?.value?.po_date ?? '-'}`;

				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("erp_group_id", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "erp_group_id",
        formatter: (row: FormGroup<PurchaseRequestItemForm>) => {
          return `${row.controls.selected_item?.value?.erp_item_group_id ?? '-'}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("vendor_id_vendor_name", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "vendor_id_name",
				cellTemplate: this.vendorTemplate,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("vat_type", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "vat_type",
				cellTemplate: this.vatTemplate,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("vat_percent", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "vat_percent",
				cellTemplate: this.vatPercentTemplate,
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("pr_note", {}, "inventoryPurchaseRequest"),
				valueFieldPath: null,
				fieldId: "pr_note",
				cellTemplate: this.prNoteTemplate,
				pinned: "right"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "delete_row",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.deleteTemplate,
				pinned: "right"
			}
		];

		this.newItemColumns = this.columns.filter(
			item =>
				item.fieldId !== "erp_group_id" &&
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
      }else if(newItem.fieldId == "price"){
        newItem.columnLabel = this.translocoService.selectTranslate("price", {}, "inventoryPurchaseRequest")
      }
      return newItem;
    });

	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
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
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}/create`
				}
			]
		});
	}
}
