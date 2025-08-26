import { formatDate } from "@shared/functions/date.functions";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class CertificatePayload extends ConcurrencyPayload {
	idUlid: string | null;
	title: string | null;
	number: string | null;
	issueDate: string | null;
	expireDate: string | null;
	documents: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: CertificateFormModel): CertificatePayload {
		const payload = new CertificatePayload();
		payload.idUlid = formData.idUlid;
		payload.title = formData.title;
		payload.number = formData.number;
		payload.issueDate = formData.issueDate ? formatDate(formData.issueDate as string) : null;
		payload.expireDate = formData.expireDate ? formatDate(formData.expireDate as string) : null;
		payload.documents = {
			items: formData.addedCertificate || [],
			deletedItems: formData.deletedCertificate || []
		};
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
