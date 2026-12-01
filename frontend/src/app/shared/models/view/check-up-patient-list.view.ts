import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPreparedCheckList, IMedEnum, IPendingList } from "../interfaces/http/ICheckUpPatientList";

export class CheckUpPatientListViewModel extends ConcurrencyRequestV2 {
	patient_id: string;
	vn: string;
	employee_id: string;
	pre_visit_id: string;
	citizen_id: string;
	patient_name: string;
	patient_name_local: string;
	dob: string;
	age: number;
	sex: string;
	department_name: string;
	department_name_local: string;
	investigation: string;
	position_name: string;
	project_name: string;
	medication_package: string;
	medication_package_local: string;
	payment_type: IMedEnum[];
	plan_name: string;
	plan_name_local: string;
	c_level: string;
	check_in_status: boolean;
	visit_uuid: string;
	patient_uuid: string;
	isPatientCheckIn?: boolean;

	static mapFromHttpModel(httpData: IPreparedCheckList): CheckUpPatientListViewModel {
		const viewData = new CheckUpPatientListViewModel();

		viewData.id = httpData.id;
		viewData.patient_id = httpData.employee_detail?.patient_details?.id;
		viewData.employee_id = httpData.employee_detail?.employee_id;
		viewData.pre_visit_id = httpData.pre_visit_no;
		viewData.citizen_id = httpData.national_id;
		viewData.patient_name = httpData.employee_detail.patient_details.person_detail.person_full_name;
		viewData.patient_name_local = httpData.employee_detail.patient_details.person_detail.person_full_name_th;
		viewData.dob = httpData.employee_detail.date_of_birth;
		viewData.age = httpData.employee_detail.age;
		viewData.sex = httpData.employee_detail.gender_detail.value;
		viewData.department_name = httpData.employee_detail.department_details.department_name_eng;
		viewData.department_name_local = httpData.employee_detail.department_details.department_name;
		viewData.position_name = httpData.employee_detail.position_name_c;
		viewData.project_name = httpData.project_setup.project_name;
		viewData.medication_package = httpData.medical_package.package_name;
		viewData.medication_package_local = httpData.medical_package.package_name_th;
		viewData.payment_type = httpData.payment_methods;
		viewData.plan_name = httpData.plan_names.plan_name;
		viewData.plan_name_local = httpData.plan_names.plan_name_th;
		viewData.c_level = httpData.employee_detail.clevel;
		viewData.check_in_status = httpData.check_in_status;
		viewData.visit_uuid = httpData.latest_visit_uuid;
		viewData.patient_uuid = httpData.employee_detail?.patient_details?.id_ulid;

		return viewData;
	}
}

export class CheckUpPatientListV2ViewModel extends ConcurrencyRequestV2 {
	patient_id: string;
	vn: string;
	employee_id: string;
	pre_visit_id: string;
	citizen_id: string;
	patient_name: string;
	patient_name_local: string;
	dob: string;
	age: number;
	sex: string;
	department_name: string;
	department_name_local: string;
	investigation: string;
	position_name: string;
	project_name: string;
	medication_package: string;
	medication_package_local: string;
	payment_type: IMedEnum[];
	plan_name: string;
	plan_name_local: string;
	c_level: string;
	check_in_status: boolean;
	visit_uuid: string;
	patient_uuid: string;
	lab_processed_order_count: number;
	lab_total_order_count: number;
	radio_processed_order_count: number;
	radio_total_order_count: number;
	isPatientCheckIn?: boolean;

	static mapFromHttpModel(httpData: IPendingList): CheckUpPatientListV2ViewModel {
		const viewData = new CheckUpPatientListV2ViewModel();

		viewData.vn = httpData?.id;
		viewData.patient_id = httpData.patient_details?.id;
		viewData.employee_id = httpData.patient_details?.employee_id ?? "";
		viewData.citizen_id = "";
		viewData.patient_name = httpData.patient_details?.person_detail?.person_full_name;
		viewData.patient_name_local = httpData.patient_details?.person_detail?.person_full_name_th;
		viewData.dob = httpData.patient_details?.person_detail?.dob;
		viewData.age = httpData.patient_details?.person_detail?.age;
		viewData.sex = httpData.patient_details.person_detail?.gender?.med_label;
		viewData.payment_type = httpData?.payment_methods;
		viewData.plan_name = httpData.plan_names?.plan_name;
		viewData.plan_name_local = httpData.plan_names?.plan_name_th;
		viewData.visit_uuid = httpData.id_ulid;
		viewData.patient_uuid = httpData.patient_details?.id_ulid;
		viewData.lab_processed_order_count = httpData?.lab_processed_order_count;
		viewData.lab_total_order_count = httpData?.lab_total_order_count;
		viewData.radio_processed_order_count = httpData?.radio_processed_order_count;
		viewData.radio_total_order_count = httpData?.radio_total_order_count;

		return viewData;
	}
}
