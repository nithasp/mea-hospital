import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PAGE_SIZE_SM } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryLocation } from "@shared/enums/inventory-master.enum";
import { InventoryMasterSupplierManagementVendorForm } from "@shared/models/forms/inventory-master-supplier-management-vendor.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-basic-info",
	templateUrl: "./basic-info.component.html",
	styleUrls: ["./basic-info.component.scss"]
})
export class BasicInfoComponent extends BaseComponent implements OnInit {
	@Input() VendorForm: FormGroup<InventoryMasterSupplierManagementVendorForm>;
	@Input() viewMode: boolean;
	@Input() viewData: any;

	public locationOptions: IRadio[] = [];
	public companytypeOptions: Array<AutoCompleteOption<any>> = [];
	public businessCategoryOptions: Array<AutoCompleteOption<any>> = [];
	public AutoCompletefilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private otherSetupStateService: InventoryMasterOtherSetupStateService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	public companytypeListApi = () => {
		delete this.AutoCompletefilters.q;
		this.otherSetupWrapperService
			.getCompanyTypeAutoCompeleteOptions({
				...this.AutoCompletefilters,
				is_active: 1,
				search_in: "company_type_name"
			})
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => {
					this.companytypeOptions = res?.content ?? [];
				}
			});
	};

	public businessCategoryListApi = () => {
		delete this.AutoCompletefilters.q;
		this.otherSetupWrapperService
			.getBusinessCategoryTypeAutoCompeleteOptions({
				...this.AutoCompletefilters,
				is_active: 1,
				search_in: "business_category_name"
			})
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => {
					this.businessCategoryOptions = res?.content ?? [];
				}
			});
	};

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LOCATION })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					res.forEach(ele => {
						this.locationOptions.push({
							value: ele.id,
							label$: this.translocoService.selectTranslate(ele.value as string, {}, "inventoryMasterSupplier"),
							checked: (this.viewData && this.viewData?.location) === ele.id || (!this.viewData.location && ele.value === InventoryLocation.LOCAL)
						});
					});
				}
			});
	}

	ngOnInit(): void {
		this.getEnumData();
		this.companytypeListApi();
		this.businessCategoryListApi();
	}

	selectionChanges(data: any, type?: any) {
		if (data && type == "company_type") this.VendorForm.controls.company_type.setValue(data.id);
		else if (data && type === "business_category") this.VendorForm.controls.business_category.setValue(data.id);
		else if (data && type === "location") this.VendorForm.controls.location.setValue(data);
		else null;
	}
}
