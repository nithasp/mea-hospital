import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { concatLocalDateTime, formatDate, formatLocalDate, formatTime } from "@shared/functions";
import { PatientOrderNutritionPayload } from "./patient-order-nutrition.payload";
import { IPatientOrderNutritionInterface } from "../forms/patient-order-nutrition.form";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";


export class IpdOrderSheetNutritionPayload extends PatientOrderNutritionPayload {
	doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: string |number |null;
	start_date_time: string;
  end_date_time: string | null;
	off_date_time: string | null;
	is_active: 1 | 0;
  note: string | null;

	static mapFromModel(formData: IPatientOrderNutritionInterface): IpdOrderSheetNutritionPayload {
		const payload = new IpdOrderSheetNutritionPayload();

    const basePayload = PatientOrderNutritionPayload.mapFromFormModel(formData);
    Object.assign(payload,basePayload);

		payload.is_on_behalf = formData.ipd_is_on_behalf ?? false;
    payload.doctor_uuid = formData.ipd_doctor_uuid;
	payload.type = formData.ipd_order_type?.id as OrderTypeEnum;
  const formattedDateTime =
  formData.ipd_start_date  && formData.ipd_start_time 
    ? concatLocalDateTime(formData.ipd_start_date , formData.ipd_start_time )
    : "";
  const startDateTime=formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT)
  payload.start_date_time = `${formatDate(formattedDateTime as string, "DD-MM-YYYY")} ${startDateTime}:00`;
  if(formData.ipd_order_type?.value  === OrderTypeEnum.CONTINUE){
    //   payload.off_date_time = formData.ipd_end_date
	// 		? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
	// 		: null;

      payload.end_date_time = formData.ipd_end_date
			? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
			: null;
    }
		payload.is_active = 1;
    payload.note = formData.ipd_note;
		return payload;
	}
}



