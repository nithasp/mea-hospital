import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-pharmacy-item-duplicate-form",
	templateUrl: "./pharmacy-item-duplicate-form.component.html",
	styleUrls: ["./pharmacy-item-duplicate-form.component.scss"]
})
export class PharmacyItemDuplicateFormComponent extends BaseComponent {
	public isLoading = false;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			id: number;
		},
		private matDialogRef: MatDialogRef<PharmacyItemDuplicateFormComponent>
	) {
		super();
	}

	public copyItem() {
		window.open(`corporate-management/pharmacy-catalog/pharmacy-item/duplicate-create/${this.data.id}`, "_blank");
		this.matDialogRef.close();
	}
}
