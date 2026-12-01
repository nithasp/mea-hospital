import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpAccountCode } from "../interfaces/http/ICorpAccountCode";
import { ICorpCatalogLabClass } from "../interfaces/http/ICorpCatalogLabClass";
import { ICorpCatalogSpecimen } from "../interfaces/http/ICorpCatalogSpecimen";
import { CorpLabCatalogUnit, ICorpLabItem } from "../interfaces/http/ICorpLabItem";
import { LabResultModal } from "./radiology-item.view";
import { IPricing } from "../interfaces/http/ICorpLabItem";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

interface ICommonObject {
	id: number;
	name: string;
}

export class CorpLabItemViewModel extends ConcurrencyRequestV2 {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: number;
	unit_local: number;
	lab_class: ICorpCatalogLabClass;
	specimen: ICorpCatalogSpecimen;
	order_confirm_text: string;
	order_confirm_text_status: boolean;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	turnaround_time: number;
	account_code: ICorpAccountCode;
	start_date: string;
	active_status: boolean;
	time_unit: number;
	check_history: boolean;
	check_history_time_unit: number;
	check_history_day: number;
	doctor_fee: boolean;
	commission: boolean;
	lis_code: string;
	reference_code: string;
	govt_name: string;
	tmt: number[];
	ahfs: string;
	ucef_code: string;
	required_form: number[];
	lab_result: LabResultModal[];
	lab_type: string;
	permission_control: boolean;
	conceal_result: boolean;
	required_form_status: boolean;
	result_type: string;
	result_unit: number;
	result_unit_obj: CorpLabCatalogUnit;
	lab_category: number;
	lab_sub_category: number;
	tmt_obj: [];
	required_forms_obj: ICommonObject;
	time_unit_obj: ICommonObject;
	unit_english_obj: CorpLabCatalogUnit;
	unit_local_obj: CorpLabCatalogUnit;
	check_history_time_unit_obj: ICommonObject;
	blood_related: boolean;
	pricing:IPricing;

	static mapFromHttpModel(httpData: ICorpLabItem): CorpLabItemViewModel {
		const viewData = new CorpLabItemViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.item_id = httpData.item_id;
		viewData.item_name_english = httpData.item_name_english;
		viewData.item_name_local = httpData.item_name_local;
		viewData.search_keyword = httpData.search_keyword;
		viewData.unit_english = httpData.unit_english;
		viewData.unit_local = httpData.unit_local;
		viewData.lab_class = httpData.lab_class ?? {};
		viewData.specimen = httpData.specimen ?? {};
		viewData.order_confirm_text = httpData.order_confirm_text;
		viewData.order_confirm_text_status = httpData.order_confirm_text_status === "Y";
		viewData.instruction_english = httpData.instruction_english;
		viewData.instruction_local = httpData.instruction_local;
		viewData.description_english = httpData.description_english;
		viewData.description_local = httpData.description_local;
		viewData.turnaround_time = httpData.turnaround_time;
		viewData.account_code = httpData.account_code ?? {};
		viewData.start_date = httpData.start_date;
		viewData.active_status = httpData.active_status === "Y";
		viewData.time_unit = httpData.time_unit;
		viewData.check_history = httpData.check_history === "Y";
		viewData.check_history_time_unit = httpData.check_history_time_unit;
		viewData.check_history_day = httpData.check_history_day;
		viewData.doctor_fee = httpData.doctor_fee === "Y";
		viewData.commission = httpData.commission === "Y";
		viewData.lis_code = httpData.lis_code;
		viewData.reference_code = httpData.reference_code;
		viewData.govt_name = httpData.govt_name;
		viewData.tmt = httpData.tmt ?? [];
		viewData.ahfs = httpData.ahfs;
		viewData.ucef_code = httpData.ucef_code;
		viewData.required_form = httpData.required_form ?? [];
		viewData.lab_result = httpData.lab_result ?? [];
		viewData.lab_type = httpData.lab_type;
		viewData.permission_control = httpData.permission_control === "Y";
		viewData.conceal_result = httpData.conceal_result === "Y";
		viewData.required_form_status = httpData.required_form_status === "Y";
		viewData.result_type = httpData.result_type;
		viewData.result_unit = httpData.result_unit;
		viewData.result_unit_obj = httpData.result_unit_obj ?? {};
		viewData.lab_category = httpData.lab_category;
		viewData.lab_sub_category = httpData.lab_sub_category;
		viewData.tmt_obj = httpData.tmt_obj ?? [];
		viewData.required_forms_obj = httpData.required_forms_obj ?? {};
		viewData.time_unit_obj = httpData.time_unit_obj ?? {};
		viewData.unit_english_obj = httpData.unit_english_obj ?? {};
		viewData.unit_local_obj = httpData.unit_local_obj ?? {};
		viewData.check_history_time_unit = httpData.check_history_time_unit ?? {};
		viewData.check_history_time_unit_obj = httpData.check_history_time_unit_obj ?? {};
		viewData.blood_related = httpData.blood_related === "Y";
		viewData.pricing = httpData.pricing ?? {}

		return viewData;
	}
}
