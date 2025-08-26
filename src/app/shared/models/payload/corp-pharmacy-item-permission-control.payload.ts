import { CorpPharmacyItemPermissionControlFormModal } from "../forms/corp-pharmacy-item-permission-control.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { convertCheckValue } from "@shared/functions/utility.functions";

export class CorpPharmacyItemPermissionControlPayload {
	item_id: number | null;
	authorized_user: string | boolean;
	authorized_patient: string | boolean;
	authorized_payer_type: string | boolean;
	notify_unauthorized_user: string | boolean;
	type: string | null;

	static mapFromFormModel(
		formData: CorpPharmacyItemPermissionControlFormModal
	): CorpPharmacyItemPermissionControlPayload {
		const payload = new CorpPharmacyItemPermissionControlPayload();

		payload.item_id = formData.item_id;
		payload.authorized_user = convertCheckValue(formData.authorized_user);
		payload.authorized_patient = convertCheckValue(formData.authorized_patient);
		payload.authorized_payer_type = convertCheckValue(formData.authorized_payer_type);
		payload.notify_unauthorized_user = convertCheckValue(formData.notify_unauthorized_user);
		payload.type = formData?.type;

		return payload;
	}
}
