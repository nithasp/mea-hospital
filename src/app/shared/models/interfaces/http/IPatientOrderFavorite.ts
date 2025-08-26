import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IPatientOrderLab } from "./IPatientOrderLab";
import { IPatientOrderMedication } from "./IPatientOrderMedication";
import { IPatientOrderNutrition } from "./IPatientOrderNutrition";
import { IPatientOrderProcedure } from "./IPatientOrderProcedure";
import { IPatientOrderRadiology } from "./IPatientOrderRadiology";
import { IPatientOrderSupply } from "./IPatientOrderSupply";

export interface IPatientOrderFavorite extends IConcurrencyRequestV2 {
	order_no: number;
	favorite_name: string;
	is_favorite: boolean;
  radiology: IPatientOrderRadiology[];
	lab: IPatientOrderLab[];
	procedure: IPatientOrderProcedure[];
	service: IPatientOrderProcedure[];
	supply: IPatientOrderSupply[];
	medication: IPatientOrderMedication[];
  nutrition: IPatientOrderNutrition[];
}
