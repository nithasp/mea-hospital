import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { InventoryMasterInventoryItemForm } from "@shared/models/forms/inventory-master-inventory-item.form";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-inventory-item-erp-connect",
	templateUrl: "./inventory-item-erp-connect.component.html",
	styleUrls: ["./inventory-item-erp-connect.component.scss"]
})
export class InventoryItemErpConnectComponent implements OnInit {
	@Input() isEdit: boolean;
	@Input() isView: boolean;
	@Input() type: string;
	@Input() erpConnectForm: FormGroup<InventoryMasterInventoryItemForm>;
	@Input() itemDetails: any;

	public purchaseOptions: IRadio[] = [];
	public statusEnum = StatusEnum;

	constructor(private translocoService: TranslocoService) {}

	ngOnInit() {
		this.purchaseOptions = [
			{
				value: "erp_purchase",
				label$: this.translocoService.selectTranslate("erp_purchase", {}, "inventoryMasterInventoryItem"),
				checked: false,
				isDisabled: true
			},
			{
				value: "his_purchase",
				label$: this.translocoService.selectTranslate("his_purchase", {}, "inventoryMasterInventoryItem"),
				checked: true
			}
		];
	}
}
