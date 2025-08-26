import { ExchangeManagementFormModel } from "../forms/exchange-management.form";

export class ExchangeManagementPayload {
  id: number;
	amount_health_score: number;
	amount_mea_coin: number
	static mapFromFormModel(formData: ExchangeManagementFormModel): ExchangeManagementPayload {
		const payload = new ExchangeManagementPayload();
    payload.id = formData.id;
		payload.amount_health_score = formData.amount_health_score;
		payload.amount_mea_coin = formData.amount_mea_coin;
		return payload;
	}
}