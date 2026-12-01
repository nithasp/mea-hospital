import { IChipSet } from "@ui/chips/chips.interfaces";

export interface IAdmitRequestCardInput {
	id: number | undefined;
	priorityStatus: string;
	requestStatus: string;
	departmentName: string;
	nurseStationName: string;
	doctorName: string;
	wards: IChipSet[];
	roomTypes: IChipSet[];
	date: Date;
	time: Date;
	diagnosisList: IChipSet[];
	diagnosisListRegional: IChipSet[];
	note: string;
	updateDate: string | undefined;
	updateByName: string | undefined;
}
