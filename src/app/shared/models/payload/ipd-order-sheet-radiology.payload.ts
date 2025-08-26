import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { concatLocalDateTime, formatDate, formatLocalDate, formatTime } from "@shared/functions";
import { IPatientOrderRadiologyFormInterface } from "../forms/patient-order-radiology.form";
import { PatientOrderRadiologyPayload } from "./patient-order-radiology.payload";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";


export class IpdOrderSheetRadiologyPayload extends PatientOrderRadiologyPayload {
	doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: string |number |null;
	start_date_time: string;
  end_date_time: string | null;
	off_date_time: string | null;
	order_no: number;
	is_active: 1 | 0;
  note: string | null;

	static mapFromModel(formData: IPatientOrderRadiologyFormInterface): IpdOrderSheetRadiologyPayload {
		const payload = new IpdOrderSheetRadiologyPayload();

    const basePayload = PatientOrderRadiologyPayload.mapFromFormModel(formData);
    Object.assign(payload,basePayload);

		payload.doctor_uuid = formData.ipd_doctor_uuid;
		payload.is_on_behalf = formData.ipd_is_on_behalf ?? false;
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



