import { forkJoin, map } from "rxjs";

import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PAGE_SIZE_SM, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryMasterSupplierManagementVendorForm } from "@shared/models/forms/inventory-master-supplier-management-vendor.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { formatDate, getCurrentDateTime, isAfterSameDay } from "@shared/functions";

@Component({
	selector: "app-company-account-detail",
	templateUrl: "./company-account-detail.component.html",
	styleUrls: ["./company-account-detail.component.scss"]
})
export class CompanyAccountDetailComponent extends BaseComponent implements OnInit {
	@Input() VendorForm: FormGroup<InventoryMasterSupplierManagementVendorForm>;
	@Input() viewMode: boolean;
	@Input() viewData: any;

	public vatTypeOptions: Array<AutoCompleteOption<any>> = [];
	public disableNotificationAlert: boolean;
	public disableMinimunStatus: boolean;
	public disableDiscountPerRateStatus: boolean;

	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public compamyRemarkOptions: Array<AutoCompleteOption<any>> = [];
	public AutoCompletefilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
	paymentMethodOptions: AutoCompleteOption<any>[];
	exsitingPaymentMethod: any[];

	public statusEnum = StatusEnum;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	public getEnumData() {
		const vatTypeRequest = this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.VAT_TYPE });
		const paymentMethodRequest = this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PAYMENT_METHOD });

		forkJoin({
			vatType: vatTypeRequest,
			paymentMethod: paymentMethodRequest
		})
			.pipe(
				map(results => {
					this.vatTypeOptions = results.vatType;
					this.paymentMethodOptions = results.paymentMethod;
				})
			)
			.subscribe();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.companyRemarkListApi();
		setTimeout(() => {
			this.disableNotificationAlert = !this.VendorForm.controls.alert_setting.value;
			this.disableMinimunStatus = !this.VendorForm.controls.minimum_amount_status.value;
			this.disableDiscountPerRateStatus = !this.VendorForm.controls.discount_rate_per_bill_status.value;
			if (this.viewData.payment_methods) {
				this.exsitingPaymentMethod = this.viewData?.payment_methods;
				this.VendorForm.controls.paymentmethods.setValue(this.exsitingPaymentMethod);
			} else {
				this.VendorForm.controls.paymentmethods.setValue(this.paymentMethodOptions.map(item => item.id));
			}
		}, 500);
	}

	public companyRemarkListApi = () => {
		delete this.AutoCompletefilters.q;
		this.otherSetupWrapperService
			.getCompanyRemarkAutoCompeleteOptions({
				...this.AutoCompletefilters,
				is_active: 1,
				search_in: "company_remark_name"
			})
			.subscribe({
				next: (res: any) => {
					this.compamyRemarkOptions = res?.content ?? [];
				}
			});
	};

	showNotificationAlert($event: MatSlideToggleChange) {
		this.disableNotificationAlert = !$event.checked;
		this.VendorForm.controls.alert_setting.setValue($event.checked);
		this.VendorForm.controls.alert_message.updateValueAndValidity();
	}
	toggleminAmont($event: MatSlideToggleChange) {
		this.disableMinimunStatus = !$event.checked;
		this.VendorForm.controls.minimum_amount_status.setValue($event.checked);
		this.VendorForm.controls.minimum_amount.updateValueAndValidity();
	}
	
  toggleDicountRate($event: MatSlideToggleChange) {
		this.disableDiscountPerRateStatus = !$event.checked;
		this.VendorForm.controls.discount_rate_per_bill_status.setValue($event.checked);
		this.VendorForm.controls.discount_rate_per_bill.updateValueAndValidity();
	}

  public onStartDateChanged() {
		const startDate = formatDate(this.VendorForm.controls.create_date.value as string, "DD-MM-YYYY");
		const currentDate = getCurrentDateTime("DD-MM-YYYY");

		this.VendorForm.controls.company_status.setValue(!isAfterSameDay(startDate, currentDate));
	}

	selectPaymentMethodChange(checked: boolean, method: any) {
		let exsitignMethods = this.VendorForm.controls.paymentmethods.value || [];

		if (checked) {
			if (!exsitignMethods.includes(method.id)) {
				exsitignMethods.push(method.id);
			}
		} else {
			exsitignMethods = exsitignMethods.filter(id => id !== method.id);
		}
		this.VendorForm.controls.paymentmethods.setValue(exsitignMethods);
		this.VendorForm.controls.paymentmethods.updateValueAndValidity();
	}

	public isPaymentMethodSelected(methodId: number): boolean {
		if (!this.viewData.payment_method) {
			return true;
		}
		return this.viewData?.payment_method?.some((m: { id: number }) => m.id === methodId) || false;
	}

	selectionChanges(data: any, type?: any) {
		if (data && type == "company_remark") this.VendorForm.controls.company_type.setValue(data);
		if (data && type == "vat_type") this.VendorForm.controls.vat_type.setValue(data.id);
		else null;
	}

	getPaymentMethodNames(): string {
		if (!this.viewData || !this.viewData.payment_method || !this.viewData.payment_method.length) {
			return "";
		}
		return this.viewData.payment_method.map((method: { name: any }) => method.name).join(", ");
	}
}
