import { FormControl, Validators } from "@angular/forms";
import { IExchangeManagement } from "../../interfaces/http/IExchangeManagement";

interface IExchangeManagementForm {
  id: FormControl<number | null> | number | null;
	amount_health_score: FormControl<number | null> | number | null;
	amount_mea_coin: FormControl<number | null> | number | null;
}

export class ExchangeManagementForm implements IExchangeManagementForm {
  id = new FormControl<number | null>(null);
	amount_health_score = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	amount_mea_coin = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
}

export class ExchangeManagementFormModel implements IExchangeManagementForm {
  id: number;
	amount_health_score: number;
	amount_mea_coin: number

	static mapFromViewModel(viewData: IExchangeManagement): ExchangeManagementFormModel {
		const formData = new ExchangeManagementFormModel();
    formData.id = viewData.id;
		formData.amount_health_score = viewData.amount_health_score;
		formData.amount_mea_coin = viewData.amount_mea_coin;
		return formData;
	}
}
