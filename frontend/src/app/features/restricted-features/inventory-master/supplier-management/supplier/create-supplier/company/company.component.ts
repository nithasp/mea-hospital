import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SupplierTypeEnum } from "@shared/enums/inventory-master.enum";
import { InventoryMasterSupplierForm } from "@shared/models/forms/inventory-master-supplier.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize, forkJoin } from "rxjs";

@Component({
	selector: "app-company",
	templateUrl: "./company.component.html",
	styleUrls: ["./company.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class CompanyComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() supplierForm: FormGroup<InventoryMasterSupplierForm>;
	@Input() supplierDetails: InventoryMasterSupplierViewModel;
	@Input() isEditMode: boolean;
	@Input() isDuplicateMode: boolean;

	public isEnumLoading: boolean;
	public supplierTypeOptions: Array<AutoCompleteOption<any>> = [];
	public supplierTypeEnum = SupplierTypeEnum;
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public locationOptions: IRadio[] = [];
	public companyTypeOptions: Array<AutoCompleteOption<any>> = [];
	public businessCategoryOptions: Array<AutoCompleteOption<any>> = [];
	public companyTypeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "company_type_name",
		is_active: 1
	};
	public businessCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "business_category_name",
		is_active: 1
	};

	constructor(
		private router: Router,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
	}

	ngAfterViewInit(): void {}

	public companyTypeListApi = (filters: ICommonFiltersV2 | any) => {
		return this.otherSetupWrapperService.getCompanyTypeAutoCompeleteOptions(filters);
	};

	public businessCategoryListApi = (filters: ICommonFiltersV2 | any) => {
		return this.otherSetupWrapperService.getBusinessCategoryTypeAutoCompeleteOptions(filters);
	};

	public getEnumData() {
		this.isEnumLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.SUPPLIER_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LOCATION })
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: ([supplierTypes, location]) => {
					this.supplierTypeOptions = supplierTypes;
					location.forEach(ele => {
						this.locationOptions.push({
							value: ele.id,
							label$: this.translocoService.selectTranslate(ele.value as string, {}, "inventoryMasterSupplier"),
						});
					});
          if(!this.supplierForm.controls.location.value){
					  this.supplierForm.controls.location.setValue(this.locationOptions[0]?.value);
          }
				}
			});
	}

	public get supplierTypeValue() {
		return this.supplierTypeOptions.find(x => x.id === this.supplierForm.controls.supplier_type.value)?.value;
	}

}
