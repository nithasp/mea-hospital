import { HolidayStatusEnum } from "@shared/enums/holidayStatus.enum";
import { formatDate, isSameDay } from "@shared/functions/date.functions";
import { IHoliday } from "@shared/models/interfaces/http/IHoliday";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class HolidayViewModel {
	holidayIdUlid: string;
	holidayDate: string;
	holidayStartDate: string;
	holidayEndDate: string;
	holidayListEndDate: string;
	isPeriodDate: boolean;
	isAnnualRecurring: boolean;
	holidayName: string;
	holidayNameLocal: string;
	institutionChipData: IChipSet[];
	institutions: string[];
	status: boolean;
	note: string;
	statusLabel: string;

	static mapFromHttp(httpData: IHoliday) {
		const viewData = new HolidayViewModel();
		viewData.holidayIdUlid = httpData?.idUlid;
		viewData.isPeriodDate = !isSameDay(httpData?.startDate, httpData?.endDate);
		viewData.holidayDate = httpData?.startDate;
		viewData.holidayStartDate = httpData?.startDate;
		viewData.holidayEndDate = httpData?.endDate;
		viewData.holidayListEndDate = formatDate(httpData?.endDate, "DD-MM-YYYY");
		viewData.holidayName = httpData?.title;
		viewData.holidayNameLocal = httpData?.title_th;
		viewData.isAnnualRecurring = httpData?.isAnnualRecurring;
		viewData.institutionChipData = Array.isArray(httpData?.locations)
			? httpData.locations.reduce((result, next) => {
					const existingOrg = result.some(i => i.id === next.instituteIdUlid);
					if (!existingOrg) {
						result.push({ id: next.instituteIdUlid, value: next.institute.title });
					}
					return result;
			  }, [] as IChipSet[])
			: [];
		viewData.institutions = (viewData.institutionChipData.map(item => item.id) as string[]) || [];
		viewData.status = httpData.holidayStatus && httpData.holidayStatus.label === HolidayStatusEnum.ACTIVE;
		viewData.statusLabel = httpData.holidayStatus && httpData.holidayStatus.label;
		viewData.note = httpData.note;
		return viewData;
	}
}
