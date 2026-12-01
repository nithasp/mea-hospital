import { IChipSet } from "@ui/chips/chips.interfaces";
import { IIpdPayor, IPayorTypeDTO, IPlanDTO } from "../interfaces/http/IIpdPayor";
import { formatLocalDateTime } from "@shared/functions";

export class IpdPayorViewModel {
	patient_id: number;
	patient_uuid: string;
	admission_id: number;
	admission_no: string;
	admission_ref: string;
	visit_id: string;
	visit_uuid: string;
	patient_name: string;
	admission_date: string | null;
	discharge_date: string | null;
	payor_type_dto_list: IPayorTypeDTO[];
	plan_dtolist: IPlanDTO[];
	total_amount: number;
	hospital_name: string;
	self_pay: boolean;
	planName: IChipSet[];
	payerType: IChipSet[];

	static mapFromHttpModel(httpData: IIpdPayor): IpdPayorViewModel {
		const viewData = new IpdPayorViewModel();

		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.admission_id = httpData.admission_id;
		viewData.admission_no = httpData.admission_no;
		viewData.admission_ref = httpData.admission_ref;
		viewData.visit_id = httpData.visit_id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.patient_name = httpData.patient_name;
		viewData.admission_date = httpData.admission_date
			? formatLocalDateTime(httpData.admission_date, "DD-MM-YYYY HH:mm")
			: null;
		viewData.discharge_date = httpData.discharge_date
			? formatLocalDateTime(httpData.discharge_date, "DD-MM-YYYY HH:mm")
			: null;
		viewData.payor_type_dto_list = httpData.payor_type_dto_list;
		viewData.plan_dtolist = httpData.plan_dtolist;
		viewData.total_amount = httpData.total_amount;
		viewData.hospital_name = httpData.hospital_name;
		viewData.self_pay = httpData.self_pay;
		viewData.payerType = httpData.payor_type_dto_list?.map(item => {
			return { id: item.id, value: item.company_name };
		});
		viewData.planName = httpData.plan_dtolist?.map(item => {
			return { id: item.plan_id, value: item.plan_name };
		});
		return viewData;
	}
}
