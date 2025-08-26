import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

import { ICompany } from "./ICompany";
import { IDepartment } from "./IDepartment";
import { IPersonMinified } from "./IPersonDetail";
import { IWardSetupWard } from "./IWardSetupWard";

export interface IMedicalRecord {
	idUlid: string;
	note: string;
	patientIdUlid: string;
	patient: IPersonMinified;
	approvedDate:string | null;
	requestedDatetime: string;
	returnedDatetime: string;
	orgIdUlid: string;
	org: ICompany;
	msoIdUlid: string;
	mso: IHospital | IClinic;
	msoDeptIdUlid: string;
	msoDept: IDepartment;
	msoFacilityResourceIdUlid: string;
	msoFacilityResource: INurseStation;
	requestedBy: IRecordedBy;
	medicalRecordDocReqStatus: IMasterData;
	medicalRecordDocReqFrom: IMasterData;
	causeDetail: string;
	statusUpdatedBy: IRecordedBy;
	statusUpdatedAt: string;
	recordVersion: number;
  masWardId:string;
  masWard: Iwards;
}

export interface IMedicalRecordCardCount {
	allMedicalRecords: number;
	activeRequest: number;
	completeRecords: number;
	[key: string]: number;
}
export interface Iwards {
  id: number;
  wardName: string;
  buildingName: string;
  buildingUuid: string;
  departmentName: string;
  departmentUuid: string;
  floorName: string;
  floorUuid: string;
  hospitalName: string;
  hospitalUuid: string;
  stationName: string;
  stationUuid: string;
  labOutlet: number;
  radiologyOutlet: number;
  pharmacyOutlet: number;
  note: string;
  isActive: number;
}
