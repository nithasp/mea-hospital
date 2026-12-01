import { parseAndFormatOrderDate, parseDate } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpSupplyItem } from "../interfaces/http/ICorpSupplyItem";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPatientOrderOutlet, IPatientOrderStationOutlet } from "../interfaces/http/IPatientOrderOutlet";
import { IPatientOrderSupply } from "../interfaces/http/IPatientOrderSupply";
import { ISupplyType } from "../interfaces/http/ISupplyType";
import { IUnit } from "../interfaces/http/IUnit";
import { DATE_PAYLOAD_FORMAT, DATETIME_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { ActiveMedicalPackageViewModel } from "./active-medical-package.view";
import { IBatchInfo } from "../interfaces/http/IInventoryBatchNo";

export class PatientOrderSupplyViewModel extends ConcurrencyRequestV2 {
	order_id: number;
	order_item_id: number;
	supply_master: ICorpSupplyItem;
	supply_type: ISupplyType;
	supply_quantity: number;
	instruction: string;
	instruction_local: string;
	outlet: IPatientOrderOutlet;
	price: number;
	supply_item_price: number;
	order_reason: string;
	order_alert: number;
	order_item_status: string;
	unit_id: IUnit;
	pharmacy_status?: IEnumData;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	end_date_time?: string;
	ipd_note: string;
	isOpd?: boolean;
	is_off: number;
	off_by: string;
	off_date_time: string;
	note: string;
	off_by_name: string | null;
	patient_medical_package_items?: ActiveMedicalPackageViewModel | null;
  station_detail: IPatientOrderStationOutlet;
  batch_list: IBatchInfo[];

	static mapFromHttpModel(httpData: IPatientOrderSupply): PatientOrderSupplyViewModel {
		const viewData = new PatientOrderSupplyViewModel();

		viewData.order_id = httpData.order_id;
		viewData.order_item_id = httpData.order_item_id;
		viewData.supply_master = httpData.supply_master;
		viewData.supply_type = httpData.supply_type;
		viewData.supply_quantity = httpData.supply_quantity;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.outlet = httpData.outlet;
		viewData.price = httpData.price ?? httpData.supply_master?.pricing?.opd_price ?? 0;
		viewData.supply_item_price = httpData.supply_master?.pricing?.opd_price ?? 0;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;
		viewData.order_item_status = httpData.order_item_status;
		viewData.unit_id = httpData.unit_id;
		viewData.ipd_order_type = httpData?.ipd_order_type;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.end_date_time =
			parseDate(httpData?.end_date_time as string, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.isOpd = httpData?.isOpd;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.off_date_time = parseAndFormatOrderDate(httpData?.off_date_time as string, DATETIME_PAYLOAD_FORMAT) ?? "";
		viewData.note = httpData?.note;
		viewData.created_by = httpData.created_by_name;
    viewData.patient_medical_package_items = httpData?.patient_medical_package_items ? ActiveMedicalPackageViewModel.mapFromHttpModel(httpData?.patient_medical_package_items) : null;
    viewData.station_detail = httpData?.station_detail;
    viewData.batch_list = httpData?.batch_infos;

		return viewData;
	}
}
