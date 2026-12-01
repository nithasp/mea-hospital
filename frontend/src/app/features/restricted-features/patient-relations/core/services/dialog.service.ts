/* eslint-disable prettier/prettier */
import { Injectable } from "@angular/core";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";

import { ManageCategoryComponent } from "../../contents/manage-category/manage-category.component";

@Injectable({
	providedIn: "root"
})
export class DialogService {
	constructor(private dialog: MatDialog) {}

	// openItemListDialog() {
	//   this.dialog.open(CategoryListComponent);
	// }

	// openItemListDialog(): MatDialogRef<CategoryListComponent> {
	//   return this.dialog.open(CategoryListComponent);
	// }

	openItemListDialog(): MatDialogRef<ManageCategoryComponent> {
		return this.dialog.open(ManageCategoryComponent);
	}
}
