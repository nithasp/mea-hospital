import { IMedicationDueFormInterface } from '@shared/models/forms/patient-order-medication.form';
import { ICorpPharmacyItem } from './ICorpPharmacyItem';
import { MedicationItemType, OutletId } from './IEmarList';
import { IEnumData } from './IEnumData';
import { IOnBehalf } from './IOnBehalf';
import { IMedicationPrescriptionTemplate, IPatientOrderMedication } from './IPatientOrderMedication'
import { IEnumV2 } from '../base/IEnumV2';

export interface IIPDPharmacyMedProfile extends IPatientOrderMedication  {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	off_date_time: string;
	off_by: string;
	is_opd_order: boolean;
	note: string;
	parent_order_no: number;
	is_active: number;
  medication_item_type: IEnumV2
	turn_around_unit_name: string;
	acknowledge_status: number;
	check_in_by: string;
	check_in_status: string;
	check_in_staff_name: string;
	check_in_staff_uuid: string;
  on_behalf?:IOnBehalf;
  first_dose: number,
  next_dose: number,
  is_generate_order: number,
  drug_item_id: ICorpPharmacyItem;
  prescription: IMedicationPrescriptionTemplate;
  prescription_item: IMedicationPrescriptionTemplate[];
  outlet_id: OutletId;
  price: number;
  order_alert: number
  order_item_status: string;
  item_id: number

}
