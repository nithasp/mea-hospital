import { Component } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-hospital-room-delete-dialog",
	templateUrl: "./hospital-room-delete-dialog.component.html",
	styleUrls: ["./hospital-room-delete-dialog.component.scss"]
})
export class HospitalRoomDeleteDialogComponent extends BaseComponent {
	constructor() {
		super();
	}
}
