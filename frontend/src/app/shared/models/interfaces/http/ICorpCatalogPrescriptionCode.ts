import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import {
	ICorpCatalogPrescriptionFrequency,
	ICorpCatalogPrescriptionIntake,
	ICorpCatalogPrescriptionIntakeForCode,
	ICorpCatalogPrescriptionRoute
} from "./ICorpCatalogPrescriptionValue";
import { ICorpCatalogUnit } from "./ICorpCatalogUnit";

export interface ICorpCatalogPrescriptionCode extends IConcurrencyRequestV2 {
	prescription_code: string;
	prescription_template: string;
	route: number;
	route_obj: ICorpCatalogPrescriptionRoute;
	dispensing_qty: number;
	dispensing_unit: number;
	dispensing_unit_obj: ICorpCatalogUnit;
	frequency: number;
	frequency_obj: ICorpCatalogPrescriptionFrequency;
	intake_list: {
		intake_id: number;
		intake_option_id: number[];
	};
	intake_list_obj: ICorpCatalogPrescriptionIntakeForCode;
	dispense_every: string;
}
