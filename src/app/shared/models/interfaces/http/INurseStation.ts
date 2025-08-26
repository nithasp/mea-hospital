import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IDepartmentWithOrganization } from "@shared/models/interfaces/http/IDepartment";
import { IEquipment } from "@shared/models/interfaces/http/IEquipment";
import { IFloor } from "@shared/models/interfaces/http/IFloor";
import { IHospitalRoom } from "@shared/models/interfaces/http/IHospitalRoom";
import { IMedicalServiceOrganization } from "@shared/models/interfaces/http/IMedicalServiceOrganization";

export interface INurseStation extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: string;
	phoneNum: string | null;
	countryCode: string | null;
	facilityResourceType: IMasterData;
	stationType: IMasterData;
	subStationType: IMasterData;
	medicalServiceOrganization: IMedicalServiceOrganization;
	department: IDepartmentWithOrganization;
	floor: IFloor;
	assignedRooms: IHospitalRoom[];
	assignedEquipments: IEquipment[];
	idInt: number;
	note: string;
	isStationSubStock: boolean;
	isActive: boolean;
	status: boolean;
	activeStartDatetime: string;
	activeEndDatetime: string;
	preferPharmacyOutlet: IPreferredStation;
	preferLaboratoryStation: IPreferredStation;
	preferRadiologyStation: IPreferredStation;
	msoDeptIdUlid: string;
	msoIdUlid: string;
	queueSlot: number | null;
	stationQueues: IStationQueues[];
}

export interface IPreferredStation extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: string;
	facilityResourceType: IMasterData;
	stationType: IMasterData;
	subStationType: IMasterData;
	status: boolean;
	isActive: boolean;
}

export interface IStationAssociationCheck {
	ScheduleMasterStationAssociation: boolean;
}

export interface IStationQueues {
	id: string;
	idUlid: string;
	servicePointNameEng: string;
	servicePointNameThai: string;
	organizationId_Ulid: string;
}

export interface INurseStationJava {
  id_ulid: string;
  id: string;
  station_id: number;
  title: string;
  note: string;
  facility_resource_type: number;
  mso_id_ulid: string;
  floor_id_ulid: string;
  record_version: number;
  is_active: number;
  organization_id_ulid: string;
  sub_station_type: string;
  station_type: string;
  prefer_pharmacy_outlet: string;
  prefer_radiology_station: string;
  prefer_laboratory_station: string;
}