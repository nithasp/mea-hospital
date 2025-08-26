import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IHospitalRoom } from "@shared/models/interfaces/http/IHospitalRoom";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";

export interface IEquipment extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: string;
	manufacturer: string;
	serialNo: string;
	purchasedDate: string;
	equipmentType: IMasterData;
	facilityResourceType: IMasterData;
	equipmentStatus: IMasterData;
	/*	Maintenance Details Array */
	maintenanceDetails: IMaintenanceDetails[];
	/* Warranty Details Object */
	warrantyDetails: IWarrantyDetails;
	assignedStation: INurseStation;
	assignedRoom: IHospitalRoom;
	assignedStationStatus: boolean;
}

export interface IMaintenanceDetails extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	maintenanceDate: string;
	calibration: boolean;
	serviceStatus: IMasterData;
	note: string | null;
	documents: IAttachment[];
}

export interface IWarrantyDetails extends IConcurrencyRequest {
	idUlid: string;
	startDate: string;
	endDate: string;
	price: string;
	warrantyStatus: IMasterData;
	maintenanceCount: number;
	note: string;
	documents: IAttachment[];
}
