import { IActiveMedicalPackage } from "../interfaces/http/IPatientActiveMedicalPackage";
import { ConcurrencyRequestV2ViewModel, IConcurrencyRequestV2ViewModel } from "./concurrency-request-v-2.view";
import {
	LabViewModel,
	MedicationViewModel,
	RadiologyViewModel,
	ServiceViewModel,
	SupplyViewModel
} from "./medical-package.view";
import { UnitViewModel } from "./unit.view";

export class ActiveMedicalPackageViewModel implements IConcurrencyRequestV2ViewModel {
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

	order_quantity: number;
	remaining_quantity: number;
	package_quantity: number;
	unit: UnitViewModel;
	price: number;
	medical_package_order_type: string;
	lab: LabViewModel | null;
	medication: MedicationViewModel | null;
	radiology: RadiologyViewModel | null;
	service: ServiceViewModel | null;
	supply: SupplyViewModel | null;
	is_cancelled: boolean | null;

	static mapFromHttpModel(httpData: IActiveMedicalPackage): ActiveMedicalPackageViewModel {
		const viewData = new ActiveMedicalPackageViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.order_quantity = httpData.order_quantity;
		viewData.remaining_quantity = httpData.remaining_quantity;
		viewData.package_quantity = httpData.package_quantity;
		viewData.unit = UnitViewModel.mapFromHttpModel(httpData.unit);
		viewData.price = httpData.price;
		viewData.medical_package_order_type = httpData.medical_package_order_type;
		viewData.lab = httpData.lab ? LabViewModel.mapFromHttpModel(httpData.lab, httpData.id) : null;
		viewData.medication = httpData.medication ? MedicationViewModel.mapFromHttpModel(httpData.medication, httpData.id) : null;
		viewData.radiology = httpData.radiology ? RadiologyViewModel.mapFromHttpModel(httpData.radiology, httpData.id) : null;
		viewData.service = httpData.service ? ServiceViewModel.mapFromHttpModel(httpData.service, httpData.id) : null;
		viewData.supply = httpData.supply ? SupplyViewModel.mapFromHttpModel(httpData.supply, httpData.id) : null;
		viewData.is_cancelled = httpData.is_cancelled;

		return { ...viewData, ...concurrencyData };
	}
}
