import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { DIALOG_WIDTH, MODAL_WIDTH } from "@shared/constants/utility";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";

import {
	DialogActionWrapperComponent,
	DialogBasicWrapperComponent,
	DialogConfirmWrapperComponent,
	DialogCustomWrapperComponent,
	DialogInputWrapperComponent
} from "./dialog-demo-wrapper/dialog-wrapper-demo.component";
import { ModalDemoWrapperComponent } from "./modal-demo-wrapper/modal-demo-wrapper.component";

@Component({
	selector: "app-modal-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, ButtonComponent],
	templateUrl: "./modal-demo.component.html",
	styleUrls: ["./modal-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ModalDemoComponent {
	constructor(private matDialog: MatDialog) {}

	openWrapperModal() {
		const dialogRef = this.matDialog.open(ModalDemoWrapperComponent, {
			autoFocus: false,
			width: MODAL_WIDTH
			// data: {}
		});
	}

	openBasicDialog() {
		const dialogRef = this.matDialog.open(DialogBasicWrapperComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
	}

	openCustomDialog() {
		const dialogRef = this.matDialog.open(DialogCustomWrapperComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
	}

	openActionDialog() {
		const dialogRef = this.matDialog.open(DialogActionWrapperComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
	}

	openInputDialog() {
		const dialogRef = this.matDialog.open(DialogInputWrapperComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
	}

	openConfirmDialog() {
		const dialogRef = this.matDialog.open(DialogConfirmWrapperComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
	}
}
