import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { AddressTypeEnum } from "@shared/enums/address-type.enum";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { AddressViewModel } from "@shared/models/view/address.view";

@Component({
	selector: "app-address-card",
	templateUrl: "./address-card.component.html",
	styleUrls: ["./address-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AddressCardComponent {
	@Input() viewData?: AddressViewModel[] = [];
	@Input() formData: AddressFormModel[] = [];
	@Input() showAddressType = true;

	@Input() mode: "view" | "edit" = "view";
	@Input() editIndex: number;
	@Input() isDeleting: boolean = false;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		address: AddressViewModel | AddressFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<{
		index: number | null;
		address: AddressViewModel | AddressFormModel | null;
	}>();

	addressTypeEnum = AddressTypeEnum;

	onEditClicked(index: number, address: AddressViewModel | AddressFormModel) {
		this.editClicked.emit({ index, address });
	}

	onDeleteClicked(index: number, address: AddressViewModel | AddressFormModel) {
		this.deleteClicked.emit({ index, address });
	}
}
