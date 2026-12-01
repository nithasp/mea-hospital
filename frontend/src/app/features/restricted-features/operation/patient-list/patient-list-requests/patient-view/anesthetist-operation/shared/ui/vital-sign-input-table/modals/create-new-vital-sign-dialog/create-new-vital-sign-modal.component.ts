import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit, inject } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ICreateNewVitalSignModalOutput, CreateNewVitalSignModalOutput } from "../../../models/common";
import { CreateNewVitalSignModalForm } from "../../../models/forms";

@Component({
	selector: "app-create-new-vital-sign-modal",
	templateUrl: "./create-new-vital-sign-modal.component.html",
	styleUrls: ["./create-new-vital-sign-modal.component.scss"],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		ModalComponent,
		ButtonComponent,
		MatDialogModule,
		InputTextareaComponent,
		IconComponent,
		InputTextComponent,
		ReactiveFormsModule
	]
})
export class CreateNewVitalSignModalComponent {
	protected isProcessing = false;

	protected readonly createNewVitalSignModalForm: FormGroup<CreateNewVitalSignModalForm>;

	private readonly _dialogRef: MatDialogRef<
		CreateNewVitalSignModalComponent,
		ICreateNewVitalSignModalOutput | undefined
	> = inject(MatDialogRef);
	private readonly _fb: FormBuilder = inject(FormBuilder);
	private readonly _cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

	constructor(@Inject(MAT_DIALOG_DATA) private readonly _data: any) {
		this.createNewVitalSignModalForm = this._fb.group<CreateNewVitalSignModalForm>(new CreateNewVitalSignModalForm());
	}

	submitHandler() {
		if (this.createNewVitalSignModalForm.invalid) {
			this.createNewVitalSignModalForm.markAllAsTouched();
			return;
		}

		this.isProcessing = true;

		const output: ICreateNewVitalSignModalOutput = CreateNewVitalSignModalOutput.mapFromFormModel(
			this.createNewVitalSignModalForm.value
		);

		setTimeout(() => {
			this.isProcessing = false;
			this._cdr.markForCheck();
			this._dialogRef.close(output);
		}, 500);
	}

	goBack() {
		this._dialogRef.close();
	}
}
