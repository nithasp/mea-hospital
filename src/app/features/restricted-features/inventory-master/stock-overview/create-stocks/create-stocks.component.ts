import { finalize, forkJoin, of, EMPTY, map } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { StockTypeEnum } from "@shared/enums/inventory-master.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { formatDate, formatLocalDateTime, getCurrentDateTime, getCurrentLocalDateTime, isAfterSameDay } from "@shared/functions";
import {
	InventoryMasterStockOverviewForm,
	InventoryMasterStockOverviewFormModel
} from "@shared/models/forms/inventory-master-stock-overview.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IInventoryMasterStockOverviewStockCategoryFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { InventoryMasterStockOverviewPayload } from "@shared/models/payload/inventory-master-stock-overview.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";

@Component({
	selector: "app-create-stocks",
	templateUrl: "./create-stocks.component.html",
	styleUrl: "./create-stocks.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterStockOverview" }]
})
export class CreateStocksComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("institution") hospital: SelectComponent;
	@ViewChild("department") department: SelectComponent;
	@ViewChild("nurseStation") nurseStation: SelectComponent;

	public isViewMode: boolean = false;
	public isEditMode: boolean = false;
	public stockTypeOptions: any[] = [];
	public stockOverViewForm: FormGroup<InventoryMasterStockOverviewForm>;
	public isMainStock: boolean = true;
	public isSubStock: boolean = false;
	public isConsumeStock: boolean = false;
	public stockTypeEnum = StockTypeEnum;
  public stockInfoOptionsData: IRadio[] = [];
  public stockInfoOptions:any [] = [];
	public isLoading: boolean = true;
	public isEnumDataLoading: boolean = false;
	public stockViewDetails: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public institutionID: string;
	public departmentID: string;
	public facilityResourceType: number;
	public stationType: number;

  public institutionReset: boolean = false;
	public isDepartmentReset: boolean = false;
	public isStationReset: boolean = false;
	public isDisbledStocktypeConditions: boolean = false;

	public stockViewId: number;

	public stockCategoryOptions: Array<AutoCompleteOption<any>> = [];

	public pageConfig: IInventoryMasterStockOverviewStockCategoryFilters = {
		module: "inventory",
		type: "Inventory Category",
		is_active: 1
	};

	public currentDate = getCurrentLocalDateTime();
	public statusEnum = StatusEnum;

	public isDepartmentHasStation: boolean = false;

  public msoTypes: any[] = [];
  public selected_stock_info_id: number = 0;
  public selected_stock_info_label: string = MsoTypeEnum.HOSPITAL;
  public isEnumLoading:boolean = false;
  public msoTypeEnum = MsoTypeEnum;
  public currentCompanyDetail: any;

	constructor(
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private fb: FormBuilder,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private formService: FormService,
		private hospitalWrapperService: HospitalWrapperService,
		private masterDataService: MasterDataService,
		private opdWrapperService: OpdWrapperService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService,
    private clinicWrapperService: ClinicWrapperService,
    private companyWrapperService: CompanyWrapperService,
    private departmentWrapperService: DepartmentWrapperService
	) {
		super();
	}

	ngOnInit(): void {
    this.getMsoTypes(); 
    //this.getCompanyDetail();
		this.isEditMode = this.router.url.includes("/edit/") && this.activatedRoute.snapshot.params["stockViewId"];
		this.isViewMode = this.router.url.includes("/view/") && this.activatedRoute.snapshot.params["stockViewId"];
   	this.getFacilityStationTypeEnum();
		this.initializeForm();
		this.stockCategoryListApi();
		this.getEnumData();   
		this.isEditMode || this.isViewMode ? this.getStockOverViewDetails() : (this.isLoading = false);
	}

  public getMsoTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.MSO_TYPES)
			.pipe(
				this.pickFirstOrUntil(),
				map((response:any)=> response.items.filter((item:any) => item.label !== MsoTypeEnum.DEPARTMENT))
			)
			.subscribe({
				next: response => {
					this.msoTypes = response;
        }
			});
	}
	public getEnumData() {
    this.isEnumLoading = true;
		forkJoin([ 
      this.departmentWrapperService.getCompanyDetail(),
      this.masterDataService.getMasterTypes(MasterDataEnum.MSO_TYPES).pipe(this.pickFirstOrUntil(), map((response:any)=> response.items.filter((item:any) => item.label !== MsoTypeEnum.DEPARTMENT))),
      this.sharedWrapperService.getEnumType({enum_type: EnumTypesApiEnum.STOCK_TYPE}),
			this.sharedWrapperService.getEnumType({enum_type: EnumTypesApiEnum.STOCK_INFO})
		  ])
			.pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isEnumLoading = false))
      )
			.subscribe({
				next: ([companyResponse, msoResponse, stockTypeRes, stockInfoRes]) => {   
          if(companyResponse && companyResponse.length) this.currentCompanyDetail = companyResponse[0];
          this.msoTypes = msoResponse as any;        
          if(stockTypeRes){
            this.stockTypeOptions = stockTypeRes.map(row => ({
              label: row?.value,
              value: row?.id
            }));
            if (
              this.stockOverViewForm &&
              this.stockOverViewForm.controls &&
              !this.stockOverViewForm.controls.stock_type.value
            ) {
              this.stockTypeOptions[0].checked = true;
              this.stockOverViewForm.controls.stock_type.setValue(this.stockTypeOptions[0]?.value);
              this.stockTypeChanged(this.stockOverViewForm.getRawValue().stock_type);
            }      
          }
          if(stockInfoRes){
            this.stockInfoOptions = stockInfoRes;
            stockInfoRes.forEach(ele => {
              this.stockInfoOptionsData.push({
                value: ele.id,
                label$: this.translocoService.selectTranslate(ele.value as string, {}, "inventoryMasterStockOverview"),						
              });
            });  
            if (
              this.stockOverViewForm &&
              this.stockOverViewForm.controls &&
              !this.stockOverViewForm.controls.stock_info.value
            ) {
              this.stockInfoOptionsData[0].checked = true;
              this.stockOverViewForm.controls.stock_info.setValue(this.stockInfoOptionsData[0]?.value);
              this.stockOverViewForm.getRawValue().stock_info
              this.stockInfoChanged(this.stockOverViewForm.getRawValue().stock_info);
            }
          }
        }       
		  });
	}
   
  public stockInfoChanged(selectedStockInfoId:any){    
    this.selected_stock_info_id = selectedStockInfoId;
    const stock_info_enum = this.stockInfoOptions.filter((item:any) => item.id === selectedStockInfoId);  
    const selectedMsoType = this.msoTypes.find(type => type.label === stock_info_enum[0]?.value);
    this.selected_stock_info_label = selectedMsoType?.label;  
    this.stockOverViewForm.controls.institution_uuid.reset();  
    this.stockOverViewForm.controls.institution_name.reset();
    this.institutionReset = !this.institutionReset;
    this.isDepartmentReset = !this.isDepartmentReset;
		this.isStationReset = !this.isStationReset;
    if(this.selected_stock_info_label === this.msoTypeEnum.COMPANY){  
      setTimeout(()=>{
        this.stockOverViewForm.controls.institution_name.setValue(this.currentCompanyDetail?.title);
        this.stockOverViewForm.controls.institution_uuid.setValue(this.currentCompanyDetail?.idUlid as string);  
        this.stockOverViewForm.controls.institution_uuid.disable();
        this.stockOverViewForm.controls.institution_uuid.updateValueAndValidity();
      },TABLE_LOAD_DELAY)    
    }else{
      this.stockOverViewForm.controls.station_uuid.setValidators([Validators.required]);
      this.stockOverViewForm.controls.institution_uuid.enable();
      this.stockOverViewForm.controls.institution_uuid.updateValueAndValidity();
    }
  }

	public loadDropdownAPI() {
    this.hospital?.loadDataFromServer();
		this.department?.loadDataFromServer();
		this.nurseStation?.loadDataFromServer();
	}  

	onInstituionInitialValueSet(data?: AutoCompleteOption<IHospital>): void {
		if (this.isEditMode || this.isViewMode) {
			this.stockOverViewForm.controls.institution_uuid.reset();
			this.stockOverViewForm.controls.institution_name.reset();
			this.resetInstitutionChildDropdowns();
		} else {
			this.stockOverViewForm.controls.institution_name.setValue(data?.value as string);
		}
		this.isDepartmentReset = !this.isDepartmentReset;
		this.isStationReset = !this.isStationReset;
	}

	ngAfterViewInit(): void {
		//this.onInstituionInitialValueSet();
	}

	onBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}`]);
	}

	public institutionDropdownApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }   
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

  clinicDropdownAPI = (pageConfig: ICommonFilters, search: string) => {	
    pageConfig.q.filters = {
      status: true
    }
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
	};  

  companyDropdownAPI = (pageConfig: ICommonFilters, search: string) => {	
    pageConfig.q.filters = {
      status: true
    }
    return this.departmentWrapperService.getCompanyDetailAutoCompleteOptions(pageConfig);
	};

	public institutionSelectedChanges(data: any) {
		this.stockOverViewForm.controls.institution_name.setValue(data?.value);
		this.institutionID = data?.id;
		this.isDepartmentReset = !this.isDepartmentReset;
		this.isStationReset = !this.isStationReset;
		this.resetInstitutionChildDropdowns();
	}

	public resetInstitutionChildDropdowns() {
		this.stockOverViewForm.controls.department_uuid.reset();
		this.stockOverViewForm.controls.department_name.reset();
		this.stockOverViewForm.controls.station_uuid.reset();
		this.stockOverViewForm.controls.station_name.reset();
		this.stockOverViewForm.updateValueAndValidity();
		this.loadDropdownAPI();
	}

	public setDepartmentInitialValue(data: any) {
		this.stockOverViewForm.controls.department_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	public setStationInitialValue(data: any) {
		this.stockOverViewForm.controls.station_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	private setFormAsUntouched() {
		this.formService.setInitialFormValue(this.stockOverViewForm.getRawValue());
		this.stockOverViewForm.markAsPristine();
		this.stockOverViewForm.markAsUntouched();
	}

	public departmentDropdownApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			parentMsoIdUlid: this.stockOverViewForm.controls.institution_uuid.value,
			department: search
		};
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search };

		pageConfig.q.searches = {
			title: search
		};
		if (!this.stockOverViewForm.controls.institution_uuid.value) return of([]);
		pageConfig.q.filters = { parentMsoIdUlid: this.stockOverViewForm.controls.institution_uuid.value, status: true };

		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public stationDropdownApi = (pageConfig: ICommonFilters, search: string) => {
		if (!this.stockOverViewForm.controls.department_uuid.value) {
			this.isDepartmentHasStation = false;
			return EMPTY;
		}
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			facilityResourceType: this.facilityResourceType,
			status: true
		};

		pageConfig.q.searches = {
			title: search
		};

		if (this.stockOverViewForm.controls.department_uuid.value)
			pageConfig.q.filters.departmentIdUlids = [this.stockOverViewForm.controls.department_uuid.value];
		if (this.stockOverViewForm.controls.institution_uuid.value)
			pageConfig.q.filters.hospital = this.stockOverViewForm.controls.institution_uuid.value;

		if (
			!this.stockOverViewForm.controls.institution_uuid.value &&
			!this.stockOverViewForm.controls.department_uuid.value
		) {
			return of([]);
		}
		this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).subscribe(response => {
			this.isDepartmentHasStation = false;
			if (response.length) {
				this.isDepartmentHasStation = true;
				this.stockOverViewForm.controls.station_uuid.setValidators([Validators.required]);
				this.stockOverViewForm.controls.station_uuid.enable();
				this.stockOverViewForm.controls.station_uuid.updateValueAndValidity();
			} else {
				this.stockOverViewForm.controls.station_uuid.clearValidators();
				this.stockOverViewForm.controls.station_uuid.disable();
				this.stockOverViewForm.controls.station_uuid.updateValueAndValidity();
			}
		});
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public stationSelectedChanges(data: any) {
		this.stockOverViewForm.controls.station_name.setValue(data?.value);
		this.setFormAsUntouched();
	}

	public getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public departmentSelectedChanges(data: any) {
		this.departmentID = data?.id;
		this.stockOverViewForm.controls.department_name.setValue(data?.value);
		this.stockOverViewForm.controls.station_name.reset();
		this.stockOverViewForm.controls.station_uuid.reset();
		this.isStationReset = !this.isStationReset;
	}

	public initializeForm() {
		this.stockOverViewForm = this.fb.group<InventoryMasterStockOverviewForm>(new InventoryMasterStockOverviewForm());
	}

	public stockCategoryListApi() {
		this.otherSetupWrapperService
			.getInventoryStockCategoryListAutoCompeleteOptions({
				...this.pageConfig
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (res: any) => {
					this.stockCategoryOptions = res?.content ?? [];
				}
			});
	}

	onSave() {
		if (this.isViewMode) {
			this.router.navigate([
				`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/edit/${this.stockViewId}`
			]);
		} else {
			if (this.stockOverViewForm.invalid) {
				this.stockOverViewForm.markAllAsTouched();
			} else {
				const formValues = this.stockOverViewForm.getRawValue();
				let payload = InventoryMasterStockOverviewPayload.mapFromFormModel(
					formValues as InventoryMasterStockOverviewFormModel
				);
				if (this.isEditMode) {
					this.updateStockView(payload, this.stockViewId);
				} else {
					this.createStockview(payload);
				}
			}
		}
	}

	public createStockview(payload: InventoryMasterStockOverviewPayload) {
		this.isLoading = true;
		this.stockOverviewWrapperServices
			.createStockView(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(response.toString());
					this.router.navigate([`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}`]);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public updateStockView(payload: InventoryMasterStockOverviewPayload, stockViewId: number) {
		this.isLoading = true;
		this.stockOverviewWrapperServices
			.updateStockView(payload, stockViewId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(response.toString());
					this.router.navigate([
						`${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/view/${stockViewId}`
					]);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getStockOverViewDetails() {
		this.stockViewId = this.activatedRoute.snapshot.params["stockViewId"];
		if (!this.stockViewId) return;

		this.isLoading = true;
		this.stockOverviewWrapperServices
			.getStockViewById(Number(this.stockViewId))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.stockViewDetails = response;
					const mappedData = InventoryMasterStockOverviewFormModel.mapFromViewModel(response);
					this.stockOverViewForm.patchValue(mappedData);
					const disabledStockTypeOptions = this.stockTypeOptions.map((elm) => {     
						const obj = Object.assign({}, elm);
            obj.checked = (obj?.value === this.stockViewDetails?.stock_type?.id) ? true : false;
           	obj.isDisabled = true;
						return obj;
					});
					this.isDisbledStocktypeConditions = true;
					this.stockTypeOptions = disabledStockTypeOptions;
					this.stockTypeChanged(this.stockOverViewForm.getRawValue().stock_type);
					this.stockOverViewForm.controls.stock_category.setValue(this.stockViewDetails?.stock_category?.id);
					this.stockOverViewForm.updateValueAndValidity();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}


  public onStartDateChanged() {
		const startDate = formatDate(this.stockOverViewForm.controls.start_date.value as string, "DD-MM-YYYY");
		const currentDate = getCurrentDateTime("DD-MM-YYYY");

		this.stockOverViewForm.controls.is_active.setValue(!isAfterSameDay(startDate, currentDate));
	}

  public onPRToggleChange(event: MatSlideToggleChange) {
		!event.checked ? this.stockOverViewForm.controls.purchase_request_prefix.reset() : null;
	}

	public stockTypeChanged(fieldsChecked: any) {
		const stockType = this.stockTypeOptions.find(item => item.value === fieldsChecked);
		switch (stockType?.label) {
			case this.stockTypeEnum.MAIN:
				this.isMainStock = true;
				this.isSubStock = false;
				this.isConsumeStock = false;
				if (!this.isEditMode) {
					this.stockOverViewForm.controls.receive_by_po.setValue(1);
					this.stockOverViewForm.controls.tr_stock_out.setValue(1);
					this.stockOverViewForm.controls.adjust_stock.setValue(1);
					this.stockOverViewForm.controls.purchase_request.setValue(1);
					this.stockOverViewForm.controls.tr_stock_in.setValue(0);
					this.stockOverViewForm.controls.waiting_receive.setValue(0);
				}
				break;
			case this.stockTypeEnum.SUB:
				this.isMainStock = false;
				this.isSubStock = true;
				this.isConsumeStock = false;
				if (!this.isEditMode) {
					this.stockOverViewForm.controls.receive_by_po.setValue(0);
					this.stockOverViewForm.controls.tr_stock_out.setValue(1);
					this.stockOverViewForm.controls.waiting_receive.setValue(0);
					this.stockOverViewForm.controls.tr_stock_in.setValue(1);
					this.stockOverViewForm.controls.purchase_request.setValue(0);
          this.stockOverViewForm.controls.purchase_request_prefix.reset();
					this.stockOverViewForm.controls.adjust_stock.setValue(1);
				}
				break;
			case this.stockTypeEnum.CONSUME:
				this.isMainStock = false;
				this.isSubStock = false;
				this.isConsumeStock = true;
				if (!this.isEditMode) {
					this.stockOverViewForm.controls.receive_by_po.setValue(0);
					this.stockOverViewForm.controls.tr_stock_out.setValue(0);
					this.stockOverViewForm.controls.waiting_receive.setValue(0);
					this.stockOverViewForm.controls.tr_stock_in.setValue(1);
					this.stockOverViewForm.controls.purchase_request.setValue(0);
					this.stockOverViewForm.controls.adjust_stock.setValue(0);
				}
				break;
		}
	}
  

	public stockCategoryListAPIs = (filters: ICommonFiltersV2 | any) => {
    filters.is_active = 1;
		return this.otherSetupWrapperService.getStockCategoryListAutoCompeleteOptions(filters);
	};
  
}
