import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { CARD_EXPIRY_MASK_PATTERN, CARD_NUMBER_MASK_PATTERN } from "@shared/constants/input-mask";
import { CardDetailForm, CardDetailFormModel } from "@shared/models/forms/patient.form";

@Component({
	selector: "app-edit-credit-card-modal",
	templateUrl: "./edit-credit-card-modal.component.html",
	styleUrls: ["./edit-credit-card-modal.component.scss"],
})
export class EditCreditCardModalComponent extends BaseComponent implements OnInit {
	constructor(
		private matDialogRef: MatDialogRef<EditCreditCardModalComponent>,
		private fb: FormBuilder,
		@Inject(MAT_DIALOG_DATA)
		public data: { cardData: CardDetailFormModel }
	) {
		super();
	}

	cardDetailForm: FormGroup<CardDetailForm>;

	ngOnInit(): void {
		this.cardDetailForm = this.fb.group<CardDetailForm>(new CardDetailForm());
		this.patchCardData();
	}

	patchCardData() {
		if (this.data.cardData) {
			this.cardDetailForm.patchValue(this.data.cardData);
		}
	}

	onClose() {
		this.cardDetailForm.reset();
		this.matDialogRef.close();
	}

	onSave() {
		this.cardDetailForm.markAllAsTouched();
		if (this.cardDetailForm.invalid) return;
		const formData = this.cardDetailForm.value;
		formData.cardNumber = formData?.cardNumber?.replace(/\s/g, "");
		// formData.cardNumber = formData?.cardNumber
		// 	? extractActualValue(formData.cardNumber as string, CARD_NUMBER_MASK_PATTERN)
		// 	: null;
		this.matDialogRef.close(formData);
	}

	getCardNumberMaskedValue(data: { maskedValue: string | null; actualValue: string | null }) {}

	getExpiryMaskedValue(data: { maskedValue: string | null; actualValue: string | null }) {}
}
