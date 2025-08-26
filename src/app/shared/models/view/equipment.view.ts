import { EquipmentServiceStatus, EquipmentStatus, EquipmentWarrantyStatus } from "@shared/enums/equipment-status.enum";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IEquipment, IMaintenanceDetails, IWarrantyDetails } from "@shared/models/interfaces/http/IEquipment";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

export class EquipmentViewModel extends ConcurrencyRequest {
	idUlid: string;
	equipmentId: string;
	manufacturerName: string;
	equipmentName: string;
	typeLabel: string;
	typeId: number;
	serialNo: string;
	purchaseDate: string;
	statusLabel: string;
	statusId: number;
	statusColor: Status;
	/*	Maintenance Details Array */
	maintenanceDetails: MaintenanceViewModel[];
	/* Warranty Details Object */
	warrantyDetails: WarrantyViewModel;
	assignedToEntity: string;
  assignedStationStatus: boolean;

	static mapFromHttpModel(httpData: IEquipment): EquipmentViewModel {
		const viewData = new EquipmentViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.equipmentId = httpData.id;
		viewData.manufacturerName = httpData.manufacturer;
		viewData.equipmentName = httpData.title;
		if (httpData.equipmentType) {
			viewData.typeLabel = httpData.equipmentType.label;
			viewData.typeId = httpData.equipmentType.idInt;
		}
		viewData.serialNo = httpData.serialNo;
		viewData.purchaseDate = httpData.purchasedDate;
		if (httpData.equipmentStatus) {
			viewData.statusLabel = httpData.equipmentStatus.label;
			viewData.statusId = httpData.equipmentStatus.idInt;
			if (httpData.equipmentStatus.label === EquipmentStatus.IN_SERVICE) {
				viewData.statusColor = StatusEnum.active;
			}
			if (httpData.equipmentStatus.label === EquipmentStatus.DISPOSAL) {
				viewData.statusColor = StatusEnum.none;
			}
			if (httpData.equipmentStatus.label === EquipmentStatus.OUT_OF_SERVICE) {
				viewData.statusColor = StatusEnum.inactive;
			}
		}
		viewData.maintenanceDetails = httpData.maintenanceDetails.map(value =>
			MaintenanceViewModel.mapFromHttpModel(value)
		);
		viewData.warrantyDetails = httpData?.warrantyDetails ? WarrantyViewModel.mapFromHttpModel(httpData.warrantyDetails) : {} as WarrantyViewModel;
		if (httpData.assignedStation) {
			viewData.assignedToEntity = httpData.assignedStation.title;
		}
		if (httpData.assignedRoom) {
			viewData.assignedToEntity = httpData.assignedRoom.title;
		}

		viewData.recordVersion = httpData.recordVersion;
		viewData.assignedStationStatus = httpData.assignedStationStatus;
		return viewData;
	}
}

export class MaintenanceViewModel extends ConcurrencyRequest {
	idUlid: string | null;
	idInt: number;
	maintenanceId: string;
	maintenanceDate: string;
	calibration: boolean;
	serviceStatusLabel: string;
	serviceStatusId: number;
	serviceStatusColor: Status;
	serviceNotes: string | null;
	serviceDocuments: Array<IAttachment>;
	serviceImages: Array<SwiperItemViewModel>;

	static mapFromHttpModel(httpData: IMaintenanceDetails): MaintenanceViewModel {
		const viewData = new MaintenanceViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.maintenanceId = httpData.id;
		viewData.maintenanceDate = httpData.maintenanceDate;
		viewData.calibration = Boolean(httpData.calibration);
		if (httpData.serviceStatus) {
			viewData.serviceStatusLabel = httpData.serviceStatus.label;
			viewData.serviceStatusId = httpData.serviceStatus.idInt;
			if (httpData.serviceStatus.label === EquipmentServiceStatus.PREVENTIVE_MAINTENANCE) {
				viewData.serviceStatusColor = StatusEnum.yellow;
			}
			if (httpData.serviceStatus.label === EquipmentServiceStatus.CORRECTIVE_MAINTENANCE) {
				viewData.serviceStatusColor = StatusEnum.orange;
			}
		}
		viewData.serviceNotes = httpData.note;
		viewData.serviceDocuments = Array.isArray(httpData.documents) ? httpData.documents : [];
		if (viewData.serviceDocuments?.length) {
			viewData.serviceImages = viewData.serviceDocuments.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}
		viewData.recordVersion = httpData.recordVersion;

		return viewData;
	}
}

export class WarrantyViewModel extends ConcurrencyRequest {
	idUlid: string;
	startDate: string;
	endDate: string;
	logoId: string;
	logoPath: string;
	warrantyPrice: string;
	warrantyStatusLabel: string;
	warrantyStatusId: number;
	warrantyStatusColor: Status;
	maintenanceCountPerMA: number;
	documents: Array<IAttachment>;
	images: Array<SwiperItemViewModel>;
	warrantyNotes: string;

	static mapFromHttpModel(httpData: IWarrantyDetails): WarrantyViewModel {
		const viewData = new WarrantyViewModel();

		viewData.idUlid = httpData.idUlid;
		viewData.startDate = httpData.startDate;
		viewData.endDate = httpData.endDate;
		viewData.warrantyPrice = httpData.price;
		if (httpData.warrantyStatus) {
			viewData.warrantyStatusLabel = httpData.warrantyStatus.label;
			viewData.warrantyStatusId = httpData.warrantyStatus.idInt;
			if (httpData.warrantyStatus.label === EquipmentWarrantyStatus.IN_WARRANTY) {
				viewData.warrantyStatusColor = StatusEnum.active;
			}
			if (httpData.warrantyStatus.label === EquipmentWarrantyStatus.OUT_OF_WARRANTY) {
				viewData.warrantyStatusColor = StatusEnum.inactive;
			}
		}
		viewData.documents = Array.isArray(httpData.documents) ? httpData.documents : [];
		if (httpData.documents.length) {
			viewData.images = httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}
		viewData.maintenanceCountPerMA = httpData.maintenanceCount;
		viewData.warrantyNotes = httpData.note;
		viewData.recordVersion = httpData.recordVersion;

		return viewData;
	}
}
