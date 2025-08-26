import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";
import { PayerCorporatePlanItemForm } from "@shared/models/forms/payer-corporate-plan.form";
import { PayerGovernmentPlanItemForm } from "@shared/models/forms/payer-government-plan.form";
import { PayerInsurancePlanItemForm } from "@shared/models/forms/payer-insurance-plan.form";

@Injectable({
	providedIn: "root"
})
export class FormDuplicationServiceService {
	private formDataSource = new BehaviorSubject<
		PayerCorporatePlanItemForm | PayerGovernmentPlanItemForm | PayerInsurancePlanItemForm | null
	>(null);
	currentFormData = this.formDataSource.asObservable();

	updateFormData(
		formData: PayerCorporatePlanItemForm | PayerGovernmentPlanItemForm | PayerInsurancePlanItemForm | any
	) {
		this.formDataSource.next(formData);
	}
}
