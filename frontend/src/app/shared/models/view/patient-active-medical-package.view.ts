import { IPatientActiveMedicalPackage } from "../interfaces/http/IPatientActiveMedicalPackage";
import { JavaPatientDetailsViewModel } from "./java-patient-details.view";
import { JavaVisitViewModel } from "./java-visit.view";
import { ActiveMedicalPackageViewModel } from "./active-medical-package.view";
import { ConcurrencyRequestV2ViewModel, IConcurrencyRequestV2ViewModel } from "./concurrency-request-v-2.view";

export class PatientActiveMedicalPackageViewModel implements IConcurrencyRequestV2ViewModel {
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
	patient: JavaPatientDetailsViewModel;
	visit: JavaVisitViewModel;
	search_keyword: string;
	package_name: string;
	package_name_th: string | null;
	description_en: string;
	description_th: string | null;
	is_custom_price: boolean;
	active_date: string | null;
	order_notification_status: string | null;
	order_notification_message: string | null;
	check_history_status: string | null;
	check_history_day: string | null;
	check_history_unit: string | null;
	billing_status: string | null;
	total_package_price: number;
	package_type: string | null;
	order_no: string | null;
	is_order_placed: number;
	package_complete_status: number;
	select_date: string;
	patient_medical_package_items: ActiveMedicalPackageViewModel[];
	can_complete: boolean;

	static mapFromHttpModel(httpData: IPatientActiveMedicalPackage): PatientActiveMedicalPackageViewModel {
		const viewData = new PatientActiveMedicalPackageViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.item_id = httpData.item_id;
		viewData.patient = JavaPatientDetailsViewModel.mapFromHttpModel(httpData.patient);
		viewData.visit = JavaVisitViewModel.mapFromHttpModel(httpData.visit);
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
		viewData.billing_status = httpData.billing_status;
		viewData.total_package_price = httpData.total_package_price;
		viewData.package_type = httpData.package_type;
		viewData.order_no = httpData.order_no;
		viewData.is_order_placed = httpData.is_order_placed;
		viewData.package_complete_status = httpData.package_complete_status;
		viewData.patient_medical_package_items = httpData.patient_medical_package_items.map(item =>
			ActiveMedicalPackageViewModel.mapFromHttpModel(item)
		);
		viewData.select_date = concurrencyData.created_at!.slice(0, 10);
		viewData.can_complete = viewData.patient_medical_package_items.some(element => (element.remaining_quantity ?? 0) < (element.package_quantity ?? 0));

		return { ...viewData, ...concurrencyData };
	}
}
