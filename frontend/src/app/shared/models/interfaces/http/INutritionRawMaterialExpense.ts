import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface INutritionRawMaterialExpense extends IConcurrencyRequestV2 {
	date: string;
  in_patient_no: number;
  cost_per_person: number;
}
