import { MergePatientModel, PatientViewModel } from "@shared/models/view/patient.view";

export interface IMergePatientData {
	columnName: string;
	columnDisplayKey: string;
	columnValueKey: string;
	columnData: IColumnData[];
}

export interface IColumnData {
	isSelected: boolean;
	isUnmerge?: boolean;
	isHideCheckBox: boolean;
	patientData: PatientViewModel | MergePatientModel;
	displayValue: string;
	value: string | boolean | number;
	patientIdUlid: string;
	key: string;
}
