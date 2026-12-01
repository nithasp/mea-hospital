import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryMasterInventoryItemForm } from "@shared/models/forms/inventory-master-inventory-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { PurchaseHistoryLogPricesComponent } from "./purchase-history-log-prices/purchase-history-log-prices.component";

@Component({
	selector: "app-inventory-item-purchase-price",
	templateUrl: "./inventory-item-purchase-price.component.html",
	styleUrls: ["./inventory-item-purchase-price.component.scss"]
})
export class InventoryItemPurchasePriceComponent extends BaseComponent implements OnInit {
	@Input() isEdit: boolean;
	@Input() isView: boolean;
	@Input() type: string;
	@Input() purchasePriceForm: FormGroup<InventoryMasterInventoryItemForm>;
	@Input() itemDetails: any;

	@ViewChild("purchaseHistoryLogPrice") purchaseHistoryLogPrice: PurchaseHistoryLogPricesComponent;

	public fixedUnitCost = new FormControl();

	public itemCostPrice: number;
	public inventoryPrice: number;

	public costTypeOptions: IRadio[] = [];

	constructor(
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private inventoryMasterInventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices
	) {
		super();
	}

	ngOnInit() {
		this.getEnumData();
		if (this.isEdit && this.itemDetails) {
			this.fixedUnitCost.setValue(this.itemDetails.fixed_unit_cost);
			this.itemCostPrice = this.itemDetails.item_cost;
			this.inventoryPrice = this.itemDetails.inventory_price;
		}
	}

	public onFixedCostInputBlurEvent() {
		if (!this.fixedUnitCost) return;

		const value = this.inventoryCalculation(this.fixedUnitCost.value);
		this.inventoryPrice = value > 9 ? this.customRound(value) : value;
		this.itemCostPrice = this.fixedUnitCost.value;

		this.purchasePriceForm.controls.fixed_unit_cost.setValue(
			this.fixedUnitCost.value != null ? this.fixedUnitCost.value.toString() : ""
		);
		this.purchasePriceForm.controls.item_cost.setValue(this.itemCostPrice != null ? this.itemCostPrice.toString() : "");
		this.purchasePriceForm.controls.inventory_price.setValue(
			this.inventoryPrice != null ? this.inventoryPrice.toString() : ""
		);
	}

	private inventoryCalculation(price: number): number {
		switch (true) {
			case price > 10 && price <= 100:
				return 13 + 1.2 * (price - 10);
			case price > 100 && price <= 1000:
				return 126 + 1.15 * (price - 100);
			case price > 1000:
				return 1161 + 1.1 * (price - 1000);
			default:
				return 1.5 + 1.25 * (price - 1);
		}
	}

	private customRound(value: number) {
		const decimalPart = value % 1;

		if (decimalPart < 0.25) {
			return Math.floor(value);
		} else if (decimalPart < 0.75) {
			return Math.floor(value) + 0.5;
		} else {
			return Math.ceil(value);
		}
	}

	getEnumData() {
		const costType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.COST_TYPE };
		this.sharedWrapperService
			.getEnumType(costType)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any[]) => {
					this.costTypeOptions = response.map((item, index) => ({
						value: item.id,
						label$: this.translocoService.selectTranslate(item.value.toLowerCase(), {}, "inventoryMasterInventoryItem"),
						checked: index === 1, // [0] Moving Avg Cost Basis roads map
						isDisabled: index !== 1 // [0] Moving Avg Cost Basis roads map
					}));

					this.purchasePriceForm.controls.cost_type.setValue(this.costTypeOptions[1].value);
				},
				error: error => {
					console.error("Failed to load enum data", error);
				}
			});
	}

	onCheckHistoryLog() {
		if (this.itemDetails && this.itemDetails.id) {
			this.inventoryMasterInventoryItemWrapperServices
				.getInventoryMasterItemPurchaseDetailLogsById(this.itemDetails.id!)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: res => {
						this.purchaseHistoryLogPrice.historyLogList = res;
						this.purchaseHistoryLogPrice.toggleDrawer();
					}
				});
		}
	}
}
