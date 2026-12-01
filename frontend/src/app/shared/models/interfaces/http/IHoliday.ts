import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";

export interface IHoliday {
	idUlid: string;
	title: string;
	note: any;
	isAnnualRecurring: boolean;
	startDate: string;
	endDate: string;
	organizationIdUlid: string;
	holidayStatus: IMasterData;
	title_th: string;
	locations: IHolidayLocation[];
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}


export interface IHolidayStatus {
	start_date: string;
	end_date: string;
  active: Boolean;
}

export interface IHolidayLocation {
	idInt: number;
	holidayIdUlid: string;
	holiday: any;
	instituteIdUlid: string;
	institute: IHolidayInstitute;
	recordVersion: number;
}

export class IHolidayInstitute {
	idUlid: string;
	title_th: any;
	organizationIdUlid: string;
	msoType: IMasterData;
	id: string;
	title: string;
}
