import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumData } from "../interfaces/http/IEnumData";
import {
	AddEventIpd,
	IVitalSign,
	OtherVitalInfo,
	PatientAdmission,
	VitalFluidIntake,
	VitalFluidOutput,
	VitalSignIpd
} from "../interfaces/http/IVitalSign";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class VitalSignViewModel extends ConcurrencyRequestV2 {
	vital_sign_ipds: VItalSignIpdViewModal[];
	vital_fluid_intakes: VitalFluidIntakesViewModal[];
	vital_fluid_outputs: VitalFluidOutput[];
	other_vital_infos: OtherVitalInfosViewModal[];
	add_event_ipds: AddEventIpdsViewModal[];

	static mapFromHttpModel(httpData: IVitalSign): VitalSignViewModel {
		const viewData = new VitalSignViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.vital_fluid_intakes = httpData.vital_fluid_intakes.map(element =>
			VitalFluidIntakesViewModal.mapFromHttpModel(element)
		);
		viewData.vital_fluid_outputs = httpData.vital_fluid_outputs;
		viewData.other_vital_infos = httpData.other_vital_infos.map(element =>
			OtherVitalInfosViewModal.mapFromHttpModel(element)
		);
		viewData.add_event_ipds = httpData.add_event_ipds.map(event => AddEventIpdsViewModal.mapFromHttpModle(event));
		viewData.vital_sign_ipds = httpData.vital_sign_ipds.map(vitalSign =>
			VItalSignIpdViewModal.mapFromHttpModel(vitalSign)
		);
		return viewData;
	}
}

export class VItalSignIpdViewModal extends ConcurrencyRequestV2 {
	date: string;
	time: string;
	temp: string;
	pr: string | number;
	rr: string | number;
	sp_o2: string | number;
	systolic: string | number;
	diastolic: string | number;
	pain_scale: number;
	patient_admission: PatientAdmission;
  weight?: number;
  height? :number;
  bsa?:number;
  bmi?: number;
	isDisabledData: boolean;

	static mapFromHttpModel(httpData: VitalSignIpd): VItalSignIpdViewModal {
		const viewData = new VItalSignIpdViewModal();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.date = httpData.date;
		viewData.time = httpData.time.slice(0, 5)?.toString() ?? "";
		viewData.temp = httpData.temp;
		viewData.pr = httpData.pr;
		viewData.rr = httpData.rr;
		viewData.sp_o2 = httpData.sp_o2;
		viewData.systolic = httpData.systolic;
		viewData.diastolic = httpData.diastolic;
		viewData.pain_scale = httpData.pain_scale;
		viewData.patient_admission = httpData.patient_admission_dto;

		return viewData;
	}
}

export class VitalFluidIntakesViewModal extends ConcurrencyRequestV2 {
	date: string;
	oral_fluid_one: number;
	oral_fluid_two: number;
	oral_fluid_three: number;
	feeding_one: number;
	feeding_two: number;
	feeding_three: number;
	parenteral_one: number;
	parenteral_two: number;
	parenteral_three: number;
	others_field_name_one: string;
	others_field_name_two: string;
	others_field_one_value_one: number;
	others_field_one_value_two: number;
	others_field_one_value_three: number;
	others_field_two_value_one: number;
	others_field_two_value_two: number;
	others_field_two_value_three: number;

	static mapFromHttpModel(httpData: VitalFluidIntake): VitalFluidIntakesViewModal {
		const viewData = new VitalFluidIntakesViewModal();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.date = httpData.date;
		viewData.oral_fluid_one = httpData.oral_fluid_one;
		viewData.oral_fluid_two = httpData.oral_fluid_two;
		viewData.oral_fluid_three = httpData.oral_fluid_three;
		viewData.feeding_one = httpData.feeding_one;
		viewData.feeding_two = httpData.feeding_two;
		viewData.feeding_three = httpData.feeding_three;
		viewData.parenteral_one = httpData.parenteral_one;
		viewData.parenteral_two = httpData.parenteral_two;
		viewData.parenteral_three = httpData.parenteral_three;
		viewData.others_field_name_one = httpData.others_field_name_one;
		viewData.others_field_name_two = httpData.others_field_name_two;
		viewData.others_field_one_value_one = httpData.others_field_one_value_one;
		viewData.others_field_one_value_two = httpData.others_field_one_value_two;
		viewData.others_field_one_value_three = httpData.others_field_one_value_three;
		viewData.others_field_two_value_one = httpData.others_field_two_value_one;
		viewData.others_field_two_value_two = httpData.others_field_two_value_two;
		viewData.others_field_two_value_three = httpData.others_field_two_value_three;
		return viewData;
	}
}

export class VitalFluidOutputsViewModal extends ConcurrencyRequestV2 {
	date: string;
	urine_one: number;
	urine_two: number;
	urine_three: number;
	emesis_one: number;
	emesis_two: number;
	emesis_three: number;
	drainage_one: number;
	drainage_two: number;
	drainage_three: number;
	others_field_name_one: string;
	others_field_name_two: string;
	others_field_one_value_one: number;
	others_field_one_value_two: number;
	others_field_one_value_three: number;
	others_field_two_value_one: number;
	others_field_two_value_two: number;
	others_field_two_value_three: number;

	static mapFromHttpModel(httpData: VitalFluidOutput): VitalFluidOutputsViewModal {
		const viewData = new VitalFluidOutputsViewModal();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.date = httpData.date;
		viewData.urine_one = httpData.urine_one;
		viewData.urine_two = httpData.urine_two;
		viewData.urine_three = httpData.urine_three;
		viewData.emesis_one = httpData.emesis_one;
		viewData.emesis_two = httpData.emesis_two;
		viewData.emesis_three = httpData.emesis_three;
		viewData.drainage_one = httpData.drainage_one;
		viewData.drainage_two = httpData.drainage_two;
		viewData.drainage_three = httpData.drainage_three;
		viewData.others_field_name_one = httpData.others_field_name_one;
		viewData.others_field_name_two = httpData.others_field_name_two;
		viewData.others_field_one_value_one = httpData.others_field_one_value_one;
		viewData.others_field_one_value_two = httpData.others_field_one_value_two;
		viewData.others_field_one_value_three = httpData.others_field_one_value_three;
		viewData.others_field_two_value_one = httpData.others_field_two_value_one;
		viewData.others_field_two_value_two = httpData.others_field_two_value_two;
		viewData.others_field_two_value_three = httpData.others_field_two_value_three;
		return viewData;
	}
}

export class OtherVitalInfosViewModal extends ConcurrencyRequestV2 {
	date: string;
	urine_one: string;
	urine_two: string;
	stool_one: string;
	stool_two: string;
	diet: string;
	weight_one: number;
	weight_two: number;
	height_one: number;
	height_two: number;
	others_field_name: string;
	others_value_one: string;
	others_value_two: string;

	static mapFromHttpModel(httpData: OtherVitalInfo): OtherVitalInfosViewModal {
		const viewData = new OtherVitalInfosViewModal();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.date = httpData.date;
		viewData.urine_one = httpData.urine_one;
		viewData.urine_two = httpData.urine_two;
		viewData.stool_one = httpData.stool_one;
		viewData.stool_two = httpData.stool_two;
		viewData.diet = httpData.diet;
		viewData.weight_one = httpData.weight_one;
		viewData.weight_two = httpData.weight_two;
		viewData.height_one = httpData.height_one;
		viewData.height_two = httpData.height_two;
		viewData.others_field_name = httpData.others_field_name;
		viewData.others_value_one = httpData.others_value_one;
		viewData.others_value_two = httpData.others_value_two;
		return viewData;
	}
}

export class AddEventIpdsViewModal extends ConcurrencyRequestV2 {
	date: string;
	time: string;
	event: IEnumData;
	note: string;
	isDisabledData: boolean;

	static mapFromHttpModle(httpData: AddEventIpd): AddEventIpdsViewModal {
		const viewData = new AddEventIpdsViewModal();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.date = httpData.date;
		viewData.time = httpData.time.slice(0, 5)?.toString() ?? "";
		viewData.event = httpData.event ?? {};
		viewData.note = httpData.note;
		return viewData;
	}
}
