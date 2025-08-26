import { Component } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-equipment-delete-dialog",
	templateUrl: "./equipment-delete-dialog.component.html",
	styleUrls: ["./equipment-delete-dialog.component.scss"]
})
export class EquipmentDeleteDialogComponent extends BaseComponent {
	constructor() {
		super();
	}
}
