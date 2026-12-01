import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IDepartmentWithOrganization } from "@shared/models/interfaces/http/IDepartment";
import { IEquipment } from "@shared/models/interfaces/http/IEquipment";
import { IFloor } from "@shared/models/interfaces/http/IFloor";
import { IMedicalServiceOrganization } from "@shared/models/interfaces/http/IMedicalServiceOrganization";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";

export interface IHospitalRoom extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: string;
	roomNumber: string;
	resourceContainerType: IMasterData;
	roomContainerCategory: IMasterData;
	medicalServiceOrg: IMedicalServiceOrganization;
	department: IDepartmentWithOrganization;
	floor: IFloor;
	assignStation: INurseStation;
	assignedEquipments: IEquipment[];
	status: boolean;
}
