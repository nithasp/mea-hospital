import {
	ILab,
	IMedicalPackage,
	IMedicalPackageItem,
	IMedication,
	IRadiology,
	IService,
	ISupply
} from "../interfaces/http/IPatientMedicalPackage";
import { IMedicationPrescriptionTemplate } from "../interfaces/http/IPatientOrderMedication";
import { ConcurrencyRequestV2ViewModel, IConcurrencyRequestV2ViewModel } from "./concurrency-request-v-2.view";
import { CorpLabItemViewModel } from "./corp-lab-item.view";
import { CorpPharmacyItemViewModel } from "./corp-pharmacy-item.view";
import { RadiologyItemViewModel } from "./corp-radiology-item.view";
import { CorpServiceItemViewModel } from "./corp-service-item.view";
import { CorpSupplyItemViewModel } from "./corp-supply-item.view";
import { UnitViewModel } from "./unit.view";

export class MedicalPackageViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;

	item_id: string;
	search_keyword: string[];
	package_name: string;
	package_name_th: string;
	description_en: string;
	description_th: string;
	is_custom_price: boolean;
	active_date: string | null;
	order_notification_status: number;
	order_notification_message: string;
	check_history_status: number;
	check_history_day: number;
	check_history_unit: string | null;
	total_price: number;
	medical_package_items: MedicalPackageItemViewModel[];

	static mapFromHttpModel(httpData: IMedicalPackage): MedicalPackageViewModel {
		const viewData = new MedicalPackageViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.item_id = httpData.item_id;
		viewData.search_keyword = httpData.search_keyword;
		viewData.package_name = httpData.package_name;
		viewData.package_name_th = httpData.package_name_th;
		viewData.description_en = httpData.description_en;
		viewData.description_th = httpData.description_th;
		viewData.is_custom_price = httpData.is_custom_price;
		viewData.active_date = httpData.active_date;
		viewData.order_notification_status = httpData.order_notification_status;
		viewData.order_notification_message = httpData.order_notification_message;
		viewData.check_history_status = httpData.check_history_status;
		viewData.check_history_day = httpData.check_history_day;
		viewData.check_history_unit = httpData.check_history_unit;
		viewData.total_price = httpData.total_price;
		viewData.medical_package_items = httpData.medical_package_items.map(item =>
			MedicalPackageItemViewModel.mapFromHttpModel(item, 0)
		);

		return { ...viewData, ...concurrencyData };
	}
}

export class MedicalPackageItemViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;

	lab: LabViewModel[];
	medication: MedicationViewModel[];
	radiology: RadiologyViewModel[];
	service: ServiceViewModel[];
	supply: SupplyViewModel[];

	static mapFromHttpModel(httpData: IMedicalPackageItem, medicalPackageItemId: number): MedicalPackageItemViewModel {
		const viewData = new MedicalPackageItemViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.lab = httpData.lab?.map(item => LabViewModel.mapFromHttpModel(item, medicalPackageItemId)) ?? [];
		viewData.medication =
			httpData.medication?.map(item => {
				const data = MedicationViewModel.mapFromHttpModel(item, medicalPackageItemId);
				// data.prescription_item = [];
				return data;
			}) ?? [];
		viewData.radiology =
			httpData.radiology?.map(item => RadiologyViewModel.mapFromHttpModel(item, medicalPackageItemId)) ?? [];
		viewData.service =
			httpData.service?.map(item => ServiceViewModel.mapFromHttpModel(item, medicalPackageItemId)) ?? [];
		viewData.supply = httpData.supply?.map(item => SupplyViewModel.mapFromHttpModel(item, medicalPackageItemId)) ?? [];

		return { ...viewData, ...concurrencyData };
	}
}

export class LabViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;

	medical_package_item_id: number;
	order_type: string;
	lab_item_id: CorpLabItemViewModel;
	package_quantity: number;
	unit: UnitViewModel;
	price: number;

	static mapFromHttpModel(httpData: ILab, medicalPackageItemId: number): LabViewModel {
		const viewData = new LabViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.medical_package_item_id = medicalPackageItemId;
		viewData.order_type = httpData.order_type;
		viewData.lab_item_id = CorpLabItemViewModel.mapFromHttpModel(httpData.lab);
		viewData.package_quantity = httpData.package_quantity;
		viewData.unit = UnitViewModel.mapFromHttpModel(httpData.unit);
		viewData.price = httpData.price;

		return { ...viewData, ...concurrencyData };
	}
}

export class MedicationViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;
	order_type: string;

	medical_package_item_id: number;
	drug_item_id: CorpPharmacyItemViewModel;
	package_quantity: number;
	dispensing_unit: UnitViewModel;
	price: number;
	prescription_item: IMedicationPrescriptionTemplate[];

	static mapFromHttpModel(httpData: IMedication, medicalPackageItemId: number): MedicationViewModel {
		const viewData = new MedicationViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.medical_package_item_id = medicalPackageItemId;
		viewData.order_type = httpData.order_type;
		viewData.drug_item_id = CorpPharmacyItemViewModel.mapFromHttpModel(httpData.pharmacy_drug);
		viewData.package_quantity = httpData.package_quantity;
		viewData.dispensing_unit = UnitViewModel.mapFromHttpModel(httpData.dispensing_unit);
		viewData.price = httpData.price;
		const prescription: IMedicationPrescriptionTemplate = {
			item_id: httpData.pharmacy_drug.prescription_templates.opd_prescription.id,
			prescription_code_id: {
				id: httpData.pharmacy_drug.prescription_templates.opd_prescription.prescription_code_id,
				prescription_code: httpData.pharmacy_drug.prescription_templates.opd_prescription.prescription_code,
				dispensing_unit_obj: httpData.pharmacy_drug.prescription_templates.opd_prescription.dispensing_unit_obj
			} as any,
			route_action_id: {
				...httpData.pharmacy_drug.prescription_templates.opd_prescription.action_obj,
				id: httpData.pharmacy_drug.prescription_templates.opd_prescription.action
			} as any,
			intake_id: {
				id: httpData.pharmacy_drug.prescription_templates.opd_prescription.pharmacy_intake_options.intake,
				intake_option_value:
					httpData.pharmacy_drug.prescription_templates.opd_prescription.pharmacy_intake_options.options.map(
						element => {
							return { id: element };
						}
					)
			} as any,
			intake_options:
				httpData.pharmacy_drug.prescription_templates.opd_prescription.pharmacy_intake_options.options.map(element => {
					return {
						intake_option_id: {
							id: element,
							option_name: ""
						}
					};
				}) as any,
			intake_text_local: "",
			intake_text: "",
			frequency_id: {
				...httpData.pharmacy_drug.prescription_templates.opd_prescription.frequency_obj,
				id: httpData.pharmacy_drug.prescription_templates.opd_prescription.frequency
			} as any,
			prescription_unit: {} as any,
			prescription_quantity: httpData.pharmacy_drug.prescription_templates.opd_prescription.dispensing_quantity,
			dispense_every: 0,
			medication_item_duration: 0,
			medication_item_quantity: 0,
			medication_item_unit: 0,
			conditions: httpData.pharmacy_drug.prescription_templates.opd_prescription.prescription_conditions,
			prescription_template: ""
		};

		viewData.prescription_item = [prescription];

		return { ...viewData, ...concurrencyData };
	}
}

export class RadiologyViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;
	order_type: string;

	medical_package_item_id: number;
	radiology_id: RadiologyItemViewModel;
	package_quantity: number;
	unit: UnitViewModel;
	price: number;

	static mapFromHttpModel(httpData: IRadiology, medicalPackageItemId: number): RadiologyViewModel {
		const viewData = new RadiologyViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.medical_package_item_id = medicalPackageItemId;
		viewData.order_type = httpData.order_type;
		viewData.radiology_id = RadiologyItemViewModel.mapFromHttpModel(httpData.radiology);
		viewData.package_quantity = httpData.package_quantity;
		viewData.unit = UnitViewModel.mapFromHttpModel(httpData.unit);
		viewData.price = httpData.price;

		return { ...viewData, ...concurrencyData };
	}
}

export class ServiceViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;

	medical_package_item_id: number;
	order_type: string;
	service_id: CorpServiceItemViewModel;
	package_quantity: number;
	unit: UnitViewModel;
	price: number;

	static mapFromHttpModel(httpData: IService, medicalPackageItemId: number): ServiceViewModel {
		const viewData = new ServiceViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.medical_package_item_id = medicalPackageItemId;
		viewData.order_type = httpData.order_type;
		viewData.service_id = CorpServiceItemViewModel.mapFromHttpModel(httpData.service);
		viewData.package_quantity = httpData.package_quantity;
		viewData.unit = UnitViewModel.mapFromHttpModel(httpData.unit);
		viewData.price = httpData.price;

		return { ...viewData, ...concurrencyData };
	}
}

export class SupplyViewModel implements IConcurrencyRequestV2ViewModel {
	id: number;
	is_active: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	created_at: string | null;
	created_by: string | null;
	created_by_name: string | null;
	updated_at: string | null;
	updated_by: string | null;
	updated_by_name: string | null;
	deleted_at: string | null;
	deleted_by: string | null;
	deleted_by_name: string | null;

	medical_package_item_id: number;
	order_type: string;
	supply_master: CorpSupplyItemViewModel;
	package_quantity: number;
	unit: UnitViewModel;
	price: number;

	static mapFromHttpModel(httpData: ISupply, medicalPackageItemId: number): SupplyViewModel {
		const viewData = new SupplyViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.medical_package_item_id = medicalPackageItemId;
		viewData.order_type = httpData.order_type;
		viewData.supply_master = CorpSupplyItemViewModel.mapFromHttpModel(httpData.supply);
		viewData.package_quantity = httpData.package_quantity;
		viewData.unit = UnitViewModel.mapFromHttpModel(httpData.unit);
		viewData.price = httpData.price;

		return { ...viewData, ...concurrencyData };
	}
}
