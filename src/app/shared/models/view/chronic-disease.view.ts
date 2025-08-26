import { formatDate, getMonthFromNumber } from "@shared/functions/date.functions";
import { IChronicDisease } from "@shared/models/interfaces/http/IChronicDisease";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class ChronicDiseaseViewModel {
	idInt: string;
	id: string;
	month: number;
	year: number;
	title: string;
	duration: string;
	codeType: string;
	note: string;
	updatedAt: string;
	updatedBy: IRecordedBy;
	recordVersion: number;

	static mapFromHttpModel(httpData: IChronicDisease): ChronicDiseaseViewModel {
		const viewData = new ChronicDiseaseViewModel();
		viewData.idInt = httpData.idInt;
		viewData.id = httpData.id;
		viewData.month = httpData?.month;
		viewData.year = httpData?.year;
		viewData.title = httpData.title;
		const monthName = httpData.month ? getMonthFromNumber(httpData?.month) : null;
		viewData.duration =
			formatDate(monthName as string, "MMMM") +
			` ${viewData.year ? formatDate(httpData.year?.toString(), "YYYY") : null}`;
		if (httpData.codeType) {
			viewData.codeType = httpData.codeType.label;
		}
		viewData.note = httpData.note;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}
