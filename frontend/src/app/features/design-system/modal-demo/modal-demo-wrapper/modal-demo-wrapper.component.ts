import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-modal-demo-wrapper",
	standalone: true,
	imports: [CommonModule, ButtonComponent, IconComponent, ModalComponent, MatDialogModule],
	templateUrl: "./modal-demo-wrapper.component.html",
	styleUrls: ["./modal-demo-wrapper.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ModalDemoWrapperComponent {
	isProcessing = false;

	submitHandler() {
		this.isProcessing = true;

		// Demo form processing
		setTimeout(() => {
			this.isProcessing = false;
		}, 1000);
	}

	submitHandlerTemplate() {
		console.log("Template Submit clicked");

		// Demo form processing
		setTimeout(() => {
			this.isProcessing = false;
		}, 1000);
	}

	cancelHandler() {
		console.log("Default Cancel clicked");
	}
}
