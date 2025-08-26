import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { ButtonComponent } from "@ui/button/button.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-dialog-basic-wrapper",
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, MatDialogModule, IconComponent],
	templateUrl: "./dialog-basic-wrapper.component.html"
})
export class DialogBasicWrapperComponent {
	description = "Once deleted, this data cannot be recovered again, are you sure you want to delete this entry?";
	title = "Delete Entry";
}

@Component({
	selector: "app-dialog-custom-wrapper",
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, MatDialogModule, IconComponent],
	templateUrl: "./dialog-custom-wrapper.component.html"
})
export class DialogCustomWrapperComponent {}

@Component({
	selector: "app-dialog-action-wrapper",
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, MatDialogModule, IconComponent],
	templateUrl: "./dialog-action-wrapper.component.html"
})
export class DialogActionWrapperComponent {}

@Component({
	selector: "app-dialog-input-wrapper",
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, MatDialogModule, IconComponent, InputTextareaComponent],
	templateUrl: "./dialog-input-wrapper.component.html"
})
export class DialogInputWrapperComponent {}

@Component({
	selector: "app-dialog-confirm-wrapper",
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, MatDialogModule, IconComponent, InputRadioComponent],
	templateUrl: "./dialog-confirm-wrapper.component.html"
})
export class DialogConfirmWrapperComponent {
	listRadio: IRadio[] = [
		{
			label: "Changes will be reflected once user Reload’s or Re-login to the system",
			value: "Changes will be reflected once user Reload’s or Re-login to the system",
			checked: true
		},
		{
			label: "Force Logout Impacted Users",
			value: "Force Logout Impacted Users"
		}
	];
}
