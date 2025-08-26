import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IQualification } from "@shared/models/interfaces/http/IQualification";

import { IRecordedBy } from "../interfaces/http/IRecordedBy";

export class QualificationViewModel implements IConcurrencyRequest {
	idInt: number;
	title: string;
	passingYear: string;
	field: string;
	institutionName: string;
	degree: string;
	updatedAt: string;
	updatedBy: IRecordedBy;
	recordVersion: number | undefined;

	static mapFromHttpModel(httpData: IQualification): QualificationViewModel {
		const viewData = new QualificationViewModel();
		viewData.idInt = httpData.idInt;
		viewData.title = httpData.title;
		viewData.passingYear = httpData.passingYear;
		viewData.field = httpData.field;
		viewData.institutionName = httpData.institutionName;
		viewData.degree = httpData.degree;
		viewData.updatedAt = httpData.updatedAt as string;
		viewData.updatedBy = httpData.updatedBy;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}
