import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IAdminssionCenterBookBed extends IConcurrencyRequestV2 {
	bed_id: number;
	note: string;
}
