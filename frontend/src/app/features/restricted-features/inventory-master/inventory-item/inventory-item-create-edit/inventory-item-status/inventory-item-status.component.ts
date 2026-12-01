/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { distinctUntilChanged } from "rxjs";

import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { InventoryMasterInventoryItemForm } from "@shared/models/forms/inventory-master-inventory-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { formatDate, getCurrentDateTime, isAfterSameDay } from "@shared/functions";

@Component({
	selector: "app-inventory-item-status",
	templateUrl: "./inventory-item-status.component.html",
	styleUrls: ["./inventory-item-status.component.scss"]
})
export class InventoryItemStatusComponent extends BaseComponent implements OnInit {
	@Input() isEdit: boolean;
	@Input() isView: boolean;
	@Input() type: string;
	@Input() statusForm: FormGroup<InventoryMasterInventoryItemForm>;
	@Input() itemDetails: any;

	@ViewChild("stockName") _stockName: SelectComponent;

	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public disableSpecificStockStatus: boolean;
	public disablePurchaseStatus: boolean;
	public statusEnum = StatusEnum;
	public stockIds: number;
	private isInitialLoad = true;

	constructor(
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices
	) {
		super();
	}

	ngOnInit(): void {
		this.disableSpecificStockStatus = !this.statusForm.controls.specific_stock_status.value;
		this.disablePurchaseStatus = !this.statusForm.controls.purchase_text_message_status.value;
		this.statusForm.controls.stock_status.valueChanges.pipe(distinctUntilChanged()).subscribe(val => {
			if (!this.isInitialLoad) {
				this.onStockStatusChange(val);
			} else {
				this.isInitialLoad = false;
			}
		});
	}

	onStockStatusChange(stockIds: any) {
		if (stockIds) {
			this.statusForm.controls.stock_name.reset();
			this.statusForm.controls.stock_name.updateValueAndValidity();
			this.stockIds = stockIds;
			this.getStockNameListAPIs();
			setTimeout(() => {
				this._stockName?.loadDataFromServerV2();
			}, 0);
		}
	}

	public getItemsStatusAPIs = (filters: ICommonFiltersV2 | any) => {
		return this.otherSetupWrapperService.getAutoCompleteItemStatusListName(filters);
	};

	toggleSpecificStockStatus($event: MatSlideToggleChange) {
		this.disableSpecificStockStatus = !$event.checked;
		this.statusForm.controls.specific_stock_status.setValue($event.checked);
		if (!$event.checked) {
			this.statusForm.controls.item_status.addValidators(Validators.required);
		} else {
			this.statusForm.controls.item_status.clearValidators();
		}

		this.statusForm.controls.stock_name.updateValueAndValidity();
	}

	togglePurchaseTextStatus($event: MatSlideToggleChange) {
		this.disablePurchaseStatus = !$event.checked;
		this.statusForm.controls.purchase_text_message_status.setValue($event.checked);
		this.statusForm.controls.purchase_text_message.updateValueAndValidity();
	}

	public onStartDateChanged() {
		const startDate = formatDate(this.statusForm.controls.start_date.value as string, "DD-MM-YYYY");
		const currentDate = getCurrentDateTime("DD-MM-YYYY");

		this.statusForm.controls.is_active.setValue(!isAfterSameDay(startDate, currentDate));
	}

	public stockNameFilter: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "stock_name",
		search_text: ""
	};

	public getStockNameListAPIs = () => {
		const filter = {
			...this.stockNameFilter
		};
		filter.inventory_stock_status = this.stockIds;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filter);
	};
}
