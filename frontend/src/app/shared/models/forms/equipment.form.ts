import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { EquipmentViewModel, MaintenanceViewModel, WarrantyViewModel } from "@shared/models/view/equipment.view";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { IAttachmentConfig } from "@ui/attachment-view/attachment-view.interface";

interface IEquipmentDetailsForm {
	equipmentID: FormControl<string> | string;
	manufacturerName: FormControl<string> | string;
	equipmentName: FormControl<string> | string;
	equipmentTypeId: FormControl<number | null> | number | null;
	equipmentTypeLabel: FormControl<string | null> | string | null;
	serialNo: FormControl<string | null> | string | null;
	purchaseDate: FormControl<string | null> | string | null;
	equipmentStatusId: FormControl<number | null> | number | null;
	equipmentStatusLabel: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class EquipmentDetailsForm implements IEquipmentDetailsForm {
	equipmentID = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	manufacturerName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	equipmentName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	equipmentTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	equipmentTypeLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	serialNo = new FormControl<string>("", { nonNullable: true });
	purchaseDate = new FormControl<string | null>("", {
		nonNullable: true
	});
	equipmentStatusId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	equipmentStatusLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});

	recordVersion = new FormControl<number | null>(null);
}

export class EquipmentDetailsFormModel extends ProgressStatus implements IEquipmentDetailsForm {
	equipmentID: string;
	manufacturerName: string;
	equipmentName: string;
	equipmentTypeLabel: string;
	equipmentTypeId: number;
	serialNo: string | null;
	purchaseDate: string | null;
	equipmentStatusLabel: string;
	equipmentStatusId: number;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: EquipmentViewModel): EquipmentDetailsFormModel {
		const formData = new EquipmentDetailsFormModel();
		formData.equipmentID = viewData.equipmentId;
		formData.manufacturerName = viewData.manufacturerName;
		formData.equipmentName = viewData.equipmentName;
		formData.equipmentTypeLabel = viewData.typeLabel;
		formData.equipmentTypeId = viewData.typeId;
		formData.serialNo = viewData.serialNo;
		formData.purchaseDate = viewData.purchaseDate;
		formData.equipmentStatusLabel = viewData.statusLabel;
		formData.equipmentStatusId = viewData.statusId;
		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}

interface IMaintenanceDetailsForm {
	idUlid: FormControl<string | null> | string | null;
	maintenanceID: FormControl<string> | string;
	maintenanceDate: FormControl<string> | string;
	calibration: FormControl<boolean> | boolean;
	serviceStatusId: FormControl<number | null> | null | number;
	serviceStatusLabel: FormControl<string | null> | string | null;
	serviceNotes: FormControl<string | null> | string | null;
	serviceDocuments: FormControl<Array<IAttachment>> | Array<IAttachment>;
	serviceDocumentsView: FormControl<IAttachmentConfig[]> | IAttachmentConfig[];
	deletedServices: FormControl<Array<string> | null> | Array<string> | null;
	addedServices: FormControl<Array<string> | null> | Array<string> | null;
	hasUpdated: FormControl<boolean | null> | boolean | null;
	recordVersion?: FormControl<number | null> | number;
}

export class MaintenanceDetailsForm implements IMaintenanceDetailsForm {
	idUlid = new FormControl<string | null>(null, {
		nonNullable: true
	});
	maintenanceID = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	maintenanceDate = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	calibration = new FormControl<boolean>(true, {
		validators: [Validators.required],
		nonNullable: true
	});
	serviceStatusId = new FormControl<null | number>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	serviceStatusLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	serviceNotes = new FormControl<string | null>("", {
		nonNullable: true
	});
	serviceDocuments = new FormControl<Array<IAttachment>>([], {
		nonNullable: true
	});
	serviceDocumentsView = new FormControl<SwiperItemViewModel[]>([], {
		nonNullable: true
	});

	deletedServices = new FormControl<Array<string> | null>([]);
	addedServices = new FormControl<Array<string> | null>([]);
	hasUpdated = new FormControl<boolean | null>(null, {
		nonNullable: true
	});
	recordVersion = new FormControl<number | null>(null);
}

export class MaintenanceDetailsFormModel extends ProgressStatus implements IMaintenanceDetailsForm {
	idUlid: string | null;
	maintenanceID: string;
	maintenanceDate: string;
	calibration: boolean;
	serviceStatusId: number;
	serviceStatusLabel: string;
	serviceNotes: string | null;
	serviceImages: Array<SwiperItemViewModel>;
	serviceDocuments: Array<IAttachment>;
	serviceDocumentsView: SwiperItemViewModel[];
	addedServices: Array<string>;
	deletedServices: Array<string>;
	hasUpdated: boolean | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: MaintenanceViewModel): MaintenanceDetailsFormModel {
		const formData = new MaintenanceDetailsFormModel();
		formData.idUlid = viewData.idUlid;
		formData.maintenanceID = viewData.maintenanceId;
		formData.maintenanceDate = viewData.maintenanceDate;
		formData.calibration = viewData.calibration;
		formData.serviceStatusId = viewData.serviceStatusId;
		formData.serviceStatusLabel = viewData.serviceStatusLabel;
		formData.serviceNotes = viewData.serviceNotes;
		formData.serviceDocuments = [...viewData.serviceDocuments];
		formData.serviceDocumentsView = viewData.serviceDocuments.map(value => {
			return { path: value.path, id: value.idUlid, altText: value.fileName } as SwiperItemViewModel;
		});
		if (viewData.serviceDocuments) {
			formData.serviceImages = viewData.serviceDocuments.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
			formData.addedServices = formData.serviceImages.map(item => item.id) as string[];
		} else {
			formData.serviceImages = [];
			formData.addedServices = [];
		}
		formData.deletedServices = [];
		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}

interface IMAWarrantyForm {
	idUlid: FormControl<string | null> | string | null;
	maStartDate: FormControl<string> | string;
	maEndDate: FormControl<string> | string;
	maPrice: FormControl<string> | string;
	maintenanceCountPerMA: FormControl<number | null> | number | null;
	maStatusId: FormControl<number | null> | number;
	maStatusLabel: FormControl<string> | string;
	maNote: FormControl<string | null> | string | null;
	documents: FormControl<Array<IAttachment>> | Array<IAttachment>;
	documentsView: FormControl<IAttachmentConfig[]> | IAttachmentConfig[];
	deletedWarranty: FormControl<Array<string> | null> | Array<string> | null;
	addedWarranty: FormControl<Array<string> | null> | Array<string> | null;
	recordVersion?: FormControl<number | null> | number;
}

export class MAWarrantyForm implements IMAWarrantyForm {
	idUlid = new FormControl<string>("", {
		nonNullable: true
	});
	maStartDate = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	maEndDate = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	maPrice = new FormControl<string>("", {
		validators: [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)],
		nonNullable: true
	});
	maintenanceCountPerMA = new FormControl<number | null>(null, {
		nonNullable: true
	});
	maStatusId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	maStatusLabel = new FormControl<string>("", {
		nonNullable: true
	});
	maNote = new FormControl<string>("", {
		nonNullable: true
	});
	documents = new FormControl<Array<IAttachment>>([], {
		nonNullable: true
	});
	documentsView = new FormControl<SwiperItemViewModel[]>([], {
		nonNullable: true
	});
	deletedWarranty = new FormControl<Array<string> | null>([]);
	addedWarranty = new FormControl<Array<string> | null>([]);

	recordVersion = new FormControl<number | null>(null);
}

export class WarrantyDetailsFormModel implements IMAWarrantyForm {
	idUlid: string | null;
	maStartDate: string;
	maEndDate: string;
	maPrice: string;
	maintenanceCountPerMA: number | null;
	maStatusId: number;
	maStatusLabel: string;
	maNote: string | null;
	images: Array<SwiperItemViewModel>;
	documents: Array<IAttachment>;
	documentsView: SwiperItemViewModel[];
	addedWarranty: Array<string>;
	deletedWarranty: Array<string>;
	recordVersion: number | undefined;

	mapImages(documents: IAttachment[]) {
		this.images = Array.isArray(documents) ? documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc)) : [];
		this.addedWarranty = this.images.map(item => item.id) as string[];
	}

	static mapFromViewModel(viewData: WarrantyViewModel): WarrantyDetailsFormModel {
		const formData = new WarrantyDetailsFormModel();
		formData.idUlid = viewData.idUlid;
		formData.maStartDate = viewData.startDate;
		formData.maEndDate = viewData.endDate;
		formData.maPrice = viewData.warrantyPrice;
		formData.maintenanceCountPerMA = viewData.maintenanceCountPerMA;
		formData.maStatusId = viewData.warrantyStatusId;
		formData.maStatusLabel = viewData.warrantyStatusLabel;
		formData.documents = [...viewData.documents];
		formData.documentsView = viewData.documents.map(value => {
			return { path: value.path, id: value.idUlid, altText: value.fileName } as SwiperItemViewModel;
		});
		if (viewData.documents) {
			formData.images = viewData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
			formData.addedWarranty = formData.images.map(item => item.id) as string[];
		} else {
			formData.images = [];
			formData.addedWarranty = [];
		}
		formData.deletedWarranty = [];
		formData.maNote = viewData.warrantyNotes;

		return formData;
	}
}
