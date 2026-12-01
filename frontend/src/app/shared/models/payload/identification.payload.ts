import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { IdentificationFormModel } from "@shared/models/forms/identification.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class IdentificationPayload extends ConcurrencyPayload {
	idUlid: string | null;
	id: string | null;
	validFrom: string | null;
	validTo: string | null;
	personIdentityType: number;
	documents: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: IdentificationFormModel): IdentificationPayload {
		const payload = new IdentificationPayload();
		payload.idUlid = formData.idUlid;
		payload.id = formData.id;
		payload.validFrom = formData.validFrom ? getUTCStartOfDay(formData.validFrom as string) : null;
		payload.validTo = formData.validTo ? getUTCEndOfDay(formData.validTo as string) : null;
		payload.personIdentityType = formData.personIdentityType as number;
		payload.documents = { items: [], deletedItems: [] };
		payload.documents = {
			items: formData.addedIdentification || [],
			deletedItems: formData.deletedIdentification || []
		};
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
