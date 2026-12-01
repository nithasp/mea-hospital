import { FormControl, FormGroup, Validators } from "@angular/forms";

import { IPayerCorpDiscountDetail, IPayerCorpDiscountFactor } from "../interfaces/http/IPayerCompanyContractMgmt";
import { PayerCorpPlanItemViewModel } from "../view/payer-company-contract-mgmt.view";

export class PayerCorpPlanItemForm {
	basicInfo = new FormGroup({
		planCode: new FormControl<string | null>(null, Validators.required),
		planName: new FormControl<string | null>(null, Validators.required),
		paymentBy: new FormControl<string | null>(null),
		priceParameter: new FormControl<string | null>(null),
		reimbursementModel: new FormControl<string | null>(null),
		note: new FormControl<string | null>(null),
		activePlanStatus: new FormGroup({
			isActive: new FormControl<boolean | null>(null),
			startDate: new FormControl<Date | null>(null),
			endDate: new FormControl<Date | null>(null)
		})
	});
	discountFactor = new FormControl<IPayerCorpDiscountFactor | null>(null);
	discountDetails = new FormControl<IPayerCorpDiscountDetail[] | null>(null);

	static mapFromViewModel(viewModel: PayerCorpPlanItemViewModel): PayerCorpPlanItemForm {
		let form = new PayerCorpPlanItemForm();
		// ... mapping forms
		return form;
	}
}
