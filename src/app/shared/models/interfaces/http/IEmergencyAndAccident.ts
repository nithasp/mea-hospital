import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IMasterDataV2 } from "../base/IMasterData";
import { IJavaPatientDetails, IJavaVisit } from "./IJavaVisit";

export interface IEmergencyAccidentCPR extends IConcurrencyRequestV2 {
  perform_by_details: any;
  start_time: string;
  end_time: string;
  start_date: string;
  end_date: string;
  duration: string;
  chest_compression: string;
  airway_management: string;
  medication: string;
  defibrillation: string;
  cpr_score: IEnumV2 | null;
  cpr_outcome: IEnumV2 | null;
  note: string;
}

export interface IEmergencyAndAccident extends IConcurrencyRequestV2 {
	patient_details: IJavaPatientDetails;
  visit_details: IJavaVisit;
  start_date: string;
  start_time: string;
  end_date: string | null;
  end_time: string | null;
  patient_status: string | null;
  arrived_by: IMasterDataV2;
  accompanied_by: string | null;
  priority: IEnumV2;
  emergency_type: IEnumV2[];
  emergency_patient_status: IMasterDataV2 | null;
  accident: number;
  location: string | null;
  helmet_use: IEnumV2 | null;
  helmet_note: string | null;
  alcohol_consumption: IEnumV2 | null;
  alcohol_note: string | null;
  emergency_cprlist: IEmergencyAccidentCPR[];
}
