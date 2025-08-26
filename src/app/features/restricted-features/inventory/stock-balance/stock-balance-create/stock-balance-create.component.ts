import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryTypeEnum, StockTypeEnum } from "@shared/enums/inventory-master.enum";
import { InventoryStockLevelEnum } from "@shared/enums/stock-level.enum";
import { isNullOrUndefined } from "@shared/functions";
import { InventoryStockBalanceForm, InventoryStockBalanceFormModel, ManualStockDetailsForm, ManualStockDetailsFormModel, MPRStockDetailForm, MPRStockDetailFormModel } from "@shared/models/forms/inventory-stock-balance.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryStockBalancePayload } from "@shared/models/payload/inventory-stock-balance.payload";
import { InventoryInfoViewModel, InventoryStockBalanceViewModel } from "@shared/models/view/inventory-stock-balance.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryStockBalanceWrapperServices } from "@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize, forkJoin, of } from "rxjs";


@Component({
	selector: "app-stock-balance-create",
	templateUrl: "./stock-balance-create.component.html",
	styleUrl: "./stock-balance-create.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class StockBalanceCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	public inventoryType: string;
	public stockBalanceItemId: number;
	public isLoading: boolean = false;
	public showSlideToggle = true;
	public stockLevel: IRadio[];
  public stockLatestDays : Array<AutoCompleteOption<any>>;
  public allInventoryTypes: Array<AutoCompleteOption<any>>;
	public inventoryStockBalanceForm: FormGroup<InventoryStockBalanceForm>;
  public stockLevelEnum = InventoryStockLevelEnum;
  public averageUsagePerDay : number;
  public totalUsage : number = 0;
  public averageUsagePerMonth: number;
  public showOtherControls: boolean = false;
  public defaultLatestDays: AutoCompleteOption<any>;
  public stockId: number;
  public inventoryTypeId: number;
  public inventoryItemInfoFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
    search_in : "item_id,item_name"
	};
  public catalogData: InventoryInfoViewModel;
  public viewModelData: InventoryStockBalanceViewModel;
  public enumDataLoaded: boolean = false;
  public stockType: string;
  public enumInventoryType: string;
            
          
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private stockBalanceWrapperServices: InventoryStockBalanceWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private fb: FormBuilder,
    private inventoryMasterWrapperInventoryItemService: InventoryMasterInventoryItemWrapperServices,
		private headerStockStateService: InventoryHeaderStockStateService
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		this.inventoryType = this.activatedRoute.snapshot.params["inventoryType"];
    if (this.inventoryType === 'equipment-asset') {
      this.enumInventoryType = InventoryTypeEnum.EQUIPMENT_AN_ASSET;
    } else if (this.inventoryType === 'medicine') {
      this.enumInventoryType = InventoryTypeEnum.MEDICINE;
    } else if (this.inventoryType === 'supply') {
      this.enumInventoryType = InventoryTypeEnum.SUPLLY;
    } else if (this.inventoryType === 'service') {
      this.enumInventoryType = InventoryTypeEnum.SERVICE;
    } else if (this.inventoryType === 'consumable') {
      this.enumInventoryType = InventoryTypeEnum.CONSUMABLE;
    } else {
      this.enumInventoryType = this.inventoryType; 
    }
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.stockBalanceItemId = params["stockBalanceItemId"] ?? null;
		});
    this.headerStockStateService._selectedStockInfo$.pipe(this.pickUntil()).subscribe(res => {
      if(res){
        this.stockId = res.id;
        this.stockType = res.stock_type.name;
      }
    });
		this.getEnumData();
    if(this.stockBalanceItemId){
      this.getDataById();
    }
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

  get manualStockDetails(): FormGroup<ManualStockDetailsForm> {
		return this.inventoryStockBalanceForm.controls
			.stock_level_details as FormGroup<ManualStockDetailsForm>;
	}

  get mprStockDetails(): FormGroup<MPRStockDetailForm> {
		return this.inventoryStockBalanceForm.controls
			.stock_level_details as FormGroup<MPRStockDetailForm>;
	}


	private getEnumData() {
    forkJoin([
			this.sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.STOCK_LEVEL }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.STOCK_LATEST_DAYS }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE})
		])
    .pipe(
      this.pickFirstOrUntil()
    ).subscribe({
      next: ([stockLevel, stockLatestDays, inventoryTypes]) => {
        this.stockLevel = stockLevel;
        this.stockLatestDays = stockLatestDays;
        this.allInventoryTypes = inventoryTypes;
        this.inventoryTypeId = inventoryTypes.filter(item => (item.value as string).toLowerCase() === this.enumInventoryType.toLowerCase())[0].id;
        this.defaultLatestDays = stockLatestDays.filter(item => item.value == 90)[0];
        this.enumDataLoaded = true;
        
      }
    })
	}

  

  public save(){
    if(this.inventoryStockBalanceForm.invalid){
      this.inventoryStockBalanceForm.markAllAsTouched();
      return;
    }

    const payload = InventoryStockBalancePayload.mapFromFormModel(this.inventoryStockBalanceForm.getRawValue() as InventoryStockBalanceFormModel);
    payload.stock_overview = this.stockId;
    payload.inventory_type = this.inventoryTypeId;
    this.stockBalanceWrapperServices.createStockBalance(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: res => {
        const successMsg = this.translocoService.translate(payload.id ? 'updated_msg' : 'created_msg', {}, "inventoryStockBalance")
        this.utilityService.showSnackBarCloseLabel(successMsg);
        this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/${this.inventoryType}`]);
      }
    })
  }

	private initializeForm() {
		this.inventoryStockBalanceForm = this.fb.group(new InventoryStockBalanceForm());
	}

  private getDataById(){
    this.isLoading = true;
    this.stockBalanceWrapperServices.getStockBalanceById(this.stockBalanceItemId).pipe(this.pickFirstOrUntil(),finalize(() => (this.isLoading = false)))
    .subscribe({
      next: res => {
        this.viewModelData = res;
        this.catalogData = res.inventory_item_info;
        const mappedData = InventoryStockBalanceFormModel.mapFromViewModel(res);
        this.disableMprForConsumeType();
		    this.inventoryStockBalanceForm.patchValue(mappedData);
        if (mappedData.stock_level_name === InventoryStockLevelEnum.MANUAL) {
          const manualStockFormGroup = this.fb.group(new ManualStockDetailsForm());
          manualStockFormGroup.patchValue(mappedData.stock_level_details as ManualStockDetailsFormModel);

          this.inventoryStockBalanceForm.setControl('stock_level_details', manualStockFormGroup);
        } else if (mappedData.stock_level_name === InventoryStockLevelEnum.MPR_CALCULATE) {
          const mprStockFormGroup = this.fb.group(new MPRStockDetailForm());
          mprStockFormGroup.patchValue(mappedData.stock_level_details as MPRStockDetailFormModel);

          this.inventoryStockBalanceForm.setControl('stock_level_details', mprStockFormGroup);
        }
        
      }
    })
  }


  public chooseStockForm(data: string) {
		if (data === InventoryStockLevelEnum.MANUAL) {
			this.inventoryStockBalanceForm.setControl('stock_level_details', this.fb.group(new ManualStockDetailsForm()));
      const stockLevelId = this.stockLevel.filter(item => item.value === InventoryStockLevelEnum.MANUAL)[0].id;
			this.inventoryStockBalanceForm.controls.stock_level_name.setValue(InventoryStockLevelEnum.MANUAL);
      this.inventoryStockBalanceForm.controls.stock_level_id.setValue(stockLevelId!);
		} else {
			this.inventoryStockBalanceForm.controls.stock_level_name.setValue(InventoryStockLevelEnum.MPR_CALCULATE);
			this.inventoryStockBalanceForm.setControl('stock_level_details', this.fb.group(new MPRStockDetailForm()));
      const stockLevelId = this.stockLevel.filter(item => item.value === InventoryStockLevelEnum.MPR_CALCULATE)[0].id;
      this.inventoryStockBalanceForm.controls.stock_level_id.setValue(stockLevelId!);
      this.mprStockDetails.controls.no_of_days.setValue(this.defaultLatestDays.id);
		}
	}

  public itemChanged(data: AutoCompleteOption<any>){
    
    if(data && data.id){
      const payload = {
        stock_id: this.stockId,
        inventory_type_id: this.inventoryTypeId,
        inventory_item_info_id: data.id
      }
      this.stockBalanceWrapperServices.isDuplicateInventoryItem(payload).pipe(this.pickFirstOrUntil()).subscribe({
        next: res => {
          if(!res){
            this.showOtherControls = true;
            this.disableMprForConsumeType();
            this.chooseStockForm(InventoryStockLevelEnum.MANUAL);
            

          }else{
            this.inventoryStockBalanceForm.controls.inventory_item_id.setErrors({ custom: true });
          }
        }
      })

      this.catalogData = InventoryInfoViewModel.mapFromHttpModel(data.data);
      
    }
    else{
      this.showOtherControls = false;
      this.inventoryStockBalanceForm.patchValue({
        stock_level_name: null,
        stock_level_id: null,
        location: null,
      })
    }
  }

  private disableMprForConsumeType() {
    if(this.stockType === StockTypeEnum.CONSUME){
      this.stockLevel.forEach(item => {
        if(item.value === InventoryStockLevelEnum.MPR_CALCULATE){
          item.isDisabled = true;
        }
      })
    }
  }

  public itemInfoApi = (filters: ICommonFiltersV2 | any) => {
    if(!this.inventoryTypeId || !this.stockId){
      return of([]);
    }
    filters.inventory_type = [this.inventoryTypeId];
    filters.stock_overview = this.stockId;
		return this.inventoryMasterWrapperInventoryItemService.getInventoryItemListAutocomplete(filters);
	};

  public validateMinMaxLevels(control: string){
    const minStock = this.manualStockDetails.value.minimum_stock_level ? +this.manualStockDetails.value.minimum_stock_level : null;
    const maxStock = this.manualStockDetails.value.maximum_stock_level ? +this.manualStockDetails.value.maximum_stock_level : null;
    const reOrderLevel = this.manualStockDetails.value.reorder_level ? +this.manualStockDetails.value.reorder_level : null;

    this.manualStockDetails.controls.minimum_stock_level.setErrors(null);
    this.manualStockDetails.controls.maximum_stock_level.setErrors(null);
    this.manualStockDetails.controls.reorder_level.setErrors(null);
    
    if (minStock !== null && maxStock !== null && minStock! >= maxStock!) {
      if(control == 'max') {
        this.manualStockDetails.controls.maximum_stock_level.setErrors({ custom: true });
        
      }else{
        this.manualStockDetails.controls.minimum_stock_level.setErrors({ custom: true });
      }
    }

    if(minStock !== null && maxStock !== null && maxStock! <= minStock! ) {
      if(control == 'min'){
        this.manualStockDetails.controls.minimum_stock_level.setErrors({custom: true});
        
      }else{
        this.manualStockDetails.controls.maximum_stock_level.setErrors({custom: true});
      }
    }

    if(maxStock !== null && reOrderLevel !== null && maxStock! <= reOrderLevel!){
        this.manualStockDetails.controls.maximum_stock_level.setErrors({custom: true});
    }

    if(minStock !== null && reOrderLevel !== null && reOrderLevel! < minStock!){
      this.manualStockDetails.controls.reorder_level.setErrors({custom: true});
    }


    if(isNullOrUndefined(minStock)){
      this.manualStockDetails.controls.minimum_stock_level.setErrors({required: true});
    }

    if(isNullOrUndefined(maxStock)){
      this.manualStockDetails.controls.maximum_stock_level.setErrors({required: true});
    }

    if(isNullOrUndefined(reOrderLevel)){
      this.manualStockDetails.controls.reorder_level.setErrors({required: true});
    }

    if(minStock == 0) this.manualStockDetails.controls.minimum_stock_level.setErrors({min: true});
    if(maxStock == 0) this.manualStockDetails.controls.maximum_stock_level.setErrors({min: true});
    if(reOrderLevel == 0) this.manualStockDetails.controls.reorder_level.setErrors({min: true});

     
  }


  public backToList() {
    this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/${this.inventoryType}`]);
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
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}/${this.inventoryType}/create`
				}
			]
		});
	}
	
	
	
	
}
