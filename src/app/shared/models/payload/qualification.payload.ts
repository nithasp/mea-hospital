import { YEAR_FORMAT } from "@shared/constants/date-time";
import { formatDate } from "@shared/functions/date.functions";
import { QualificationFormModel } from "@shared/models/forms/qualification.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class QualificationPayload extends ConcurrencyPayload {
	title: string;
	field: string;
	passingYear: string | null;
	degree: string;
	institutionName: string;
	idInt: number | null;

	static mapFromFormModel(formData: QualificationFormModel): QualificationPayload {
		const payload = new QualificationPayload();
		payload.idInt = formData.idInt;
		payload.title = formData.title as string;
		payload.field = formData.field as string;
		payload.passingYear = formData.passingYear ? formatDate(formData.passingYear as string, YEAR_FORMAT) : null;
		payload.institutionName = formData.institutionName as string;
		payload.degree = formData.degree as string;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
