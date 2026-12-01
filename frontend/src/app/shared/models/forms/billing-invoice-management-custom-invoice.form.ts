import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { IBillingPaymentViewModel, IIncomeTypeResponseViewModel } from "../view/billing-payment.view";
import { getCurrentLocalDateTime } from "@shared/functions";

export interface IBillingInvoiceManagementCustomInvoiceForm {
	customInvoiceNumber: FormControl<string | null>;
	billDate: FormControl<string | null>;
	topic: FormControl<string | null>;
	billTo: FormControl<string | null>;
	accordingToTheCertificateOf: FormControl<string | null>;
	accordingToTheCertificateTo: FormControl<string | null>;
	referralDate: FormControl<string | null>;
	patientName: FormControl<string | null>;
	patientId: FormControl<string | null>;
	visitType: FormControl<string | null>;
	anVn: FormControl<string | null>;
	whichIsRelationship: FormControl<string | null>;
	toOwnerOfTheRights: FormControl<string | null>;
	diagnosis: FormControl<string | null>;
	startDate: FormControl<string | null>;
	endDate: FormControl<string | null>;
	totalDay: FormControl<string | null>;
  role: FormControl<string | null>;
  affiliatedWith: FormControl<string | null>;

	incomeTypes: FormArray<FormGroup<IIncomeTypeForm>>;
	billingData: FormControl<IBillingPaymentViewModel | null>;
}

export interface IIncomeTypeForm {
	note: FormControl<string | null>;
	incomeTypeViewData: FormControl<IIncomeTypeResponseViewModel | null>;
}

export class BillingInvoiceManagementCustomInvoiceForm implements IBillingInvoiceManagementCustomInvoiceForm {
	customInvoiceNumber: FormControl<string | null> = new FormControl("test");
	billDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime());
	topic: FormControl<string | null> = new FormControl("test");
	billTo: FormControl<string | null> = new FormControl("test");
	accordingToTheCertificateOf: FormControl<string | null> = new FormControl("test");
	accordingToTheCertificateTo: FormControl<string | null> = new FormControl("test");
	referralDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime());
	patientName: FormControl<string | null> = new FormControl("Sayomphu");
	patientId: FormControl<string | null> = new FormControl("123");
	visitType: FormControl<string | null> = new FormControl("IPD");
	anVn: FormControl<string | null> = new FormControl("456");
	whichIsRelationship: FormControl<string | null> = new FormControl("test");
	toOwnerOfTheRights: FormControl<string | null> = new FormControl("test");
	diagnosis: FormControl<string | null> = new FormControl("test");
	startDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime());
	endDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime());
	totalDay: FormControl<string | null> = new FormControl("test");
	role: FormControl<string | null> = new FormControl("test");
	affiliatedWith: FormControl<string | null> = new FormControl("test");

	incomeTypes: FormArray<FormGroup<IIncomeTypeForm>> = new FormArray<FormGroup<IIncomeTypeForm>>([]);
	billingData: FormControl<IBillingPaymentViewModel | null> = new FormControl(null);

	static mapFromViewModel(data: IBillingPaymentViewModel): IBillingInvoiceManagementCustomInvoiceForm {
		const formData: IBillingInvoiceManagementCustomInvoiceForm = new BillingInvoiceManagementCustomInvoiceForm();

		formData.billingData.setValue(data);

		for (const incomeType of data.incomeTypeResponses) {
			const form: FormGroup<IIncomeTypeForm> = new FormGroup<IIncomeTypeForm>({
				note: new FormControl("test"),
				incomeTypeViewData: new FormControl(incomeType)
			});
			formData.incomeTypes.push(form);
		}

		// formData.patientId.disable();
		// formData.visitType.disable();
		// formData.anVn.disable();
		// formData.totalDay.disable();

		return formData;
	}
}
