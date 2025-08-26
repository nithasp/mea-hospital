import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ILabBloodReserved } from "./ILabBloodReserved";

export interface ILabBloodDispatched extends IConcurrencyRequestV2 {
	id: number;
	dispatched_status: string;
	dispatched_note: string;
	return_note: string;
	dispatched_date: string;
	return_date_time: string;
	collected_date: string;
	collector_uuid: string;
	collector_staff_id: string;
	collector_full_name: string;
	dispatcher_uuid: string;
	dispatcher_staff_id: string;
	dispatcher_full_name: string;
	blood_reserved: ILabBloodReserved;
}
