import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IDentalTreatment } from "./IDentalTreatment";

export  interface IDentalFavorites  extends IConcurrencyRequestV2 {
  favorite_name:string;
  dental_treatment: IDentalTreatment[]
}