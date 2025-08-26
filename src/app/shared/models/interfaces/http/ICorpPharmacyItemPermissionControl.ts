import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpPharmacyItemPermissionControl extends IConcurrencyRequestV2 {
	id: number;
	item_id: number;
	authorized_user: string;
	authorized_patient: string;
	authorized_payer_type: string;
	notify_unauthorized_user: string;
	type: string;
}

export interface ICommonObject {
	id: number;
	name: string;
}
