import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { CropLabClass } from "./ICorpLabClass";
import { ICorpRadiologyItem } from "./ICorpRadiologyItem";
import { ICorpServiceItem } from "./ICorpServiceItem";
import { ICorpSupplyItem } from "./ICorpSupplyItem";
import { ILabItem } from "./ILabItem";
import { IModalityType } from "./IModalityType";

import { IPatientOrderOutlet } from "./IPatientOrderOutlet";
import { IPatientOrderProcedure } from "./IPatientOrderProcedure";
import { IPatientOrderRadiology } from "./IPatientOrderRadiology";
import { IPatientOrderSupply } from "./IPatientOrderSupply";
import { ISeverityEnum } from "./ISeverityEnum";

export interface ISearchOrder extends IConcurrencyRequestV2 {
	order_item_id: number;
	instruction?: string;
	instruction_local: string;
	severity?: ISeverityEnum;
	lab_class_id?: CropLabClass;
	lab_item_id?: ILabItem;
	lab_specimen_id: string;
	lab_type?: string;
	order_item_status: string;
	turn_around_time?: number;
	turn_around_time_unit?: number;
	price: number;
	outlet?: IPatientOrderOutlet;
	order_reason: string;
	order_alert: string;
	is_active: number;
	order_id: number;
	turn_around_unit_name?: string;
	type: string;
	modality?: IModalityType;
	radiology_id?: ICorpRadiologyItem;
	service_id: ICorpServiceItem;
	supply_master: ICorpSupplyItem;
}
