import { IMedicationPrescriptionFormTemplate } from "@shared/models/forms/patient-order-medication-prescription.form";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2"
import { ICorpPharmacyItem } from "./ICorpPharmacyItem"

export interface IEmarList extends IConcurrencyRequestV2 {
    order_type: any;
    start_date_time: any;
    end_date_time: any;
    on_behalf: any;
    is_off: any;
    off_date_time: any;
    off_by: any;
    is_opd_order: any;
    is_on_behalf: any;
    note: any;
    order_item_id: number;
    drug_item_id: ICorpPharmacyItem;
    medication_item_type: MedicationItemType
    medication_item_duration: string
    medication_item_quantity: string
    price: number;
    outlet_id: OutletId;
    prescription_item: IMedicationPrescriptionFormTemplate[];
    patient_emars: PatientEmar[];
    is_active: number;
    order_reason: string;
    order_reason_obj: any[];
    narcotic_consent: string;
    psychotropic_consent: string;
    drug_consent: string;
    type: string;
    order_id: number;
    order_item_status: string;
    pharmacy_status: PharmacyStatus;
    return_reason: any;
    cancel_reason: any;
    return_quantity: any;
    check_in_status: any;
    acknowledge_status: any;
    staff_uuid: any;
    staff_name: any;
    check_in_staff_uuid: any;
    check_in_staff_name: any;
    old_outlet: any;
    due_medication_request: DueMedicationRequest;
    can_revert_or_cancel: boolean;
    //
    
  }

  export interface PatientEmar extends IConcurrencyRequestV2 {
    id: number
    emar_status: EmarStatus
    frequency_time: string
    frequency_date: string
    primary_nurse_uuid: string
    secondary_nurse_uuid: string
    notes: string
    skip_reason: string
    on_going_status: number
    on_going_start: string
    on_going_end: string
  }

  export interface EmarStatus extends IConcurrencyRequestV2{
    id: number
    name: string
    sequence: number
    enum_type: string
    is_active: number
  }

  export interface DueMedicationRequest extends IConcurrencyRequestV2{
    item_id: number
    indication_reason: any
    medical_dispensing_detail: any
    due_support_reasons: any[]
    due_consent: string
    is_active: number
  }

  export interface MedicationItemType extends IConcurrencyRequestV2{
    created_by_name: any
    updated_by_name: any
    deleted_by_name: any
    id: number
    name: string
    sequence: number
    enum_type: string
    is_active: number
  }

  export interface PharmacyStatus extends IConcurrencyRequestV2{
    created_by_name: any
    updated_by_name: any
    deleted_by_name: any
    id: number
    name: string
    sequence: number
    enum_type: string
    is_active: number
  }

  export interface OutletId extends IConcurrencyRequestV2{
    id: number;
    outlet_id: string;
    outlet_name: string;
    is_active: number;
    type: string;
    hospital_uuid: string;
    hospital_name: string;
    department_uuid: string;
    department_name: string;
  }

  export interface SkippedUpdatePayload {
      order_item_id: number;
			frequency_date: string;
			frequency_time: string;
			first_nurse_uuid: string | null;
			secondary_nurse_uuid: string | null;
			notes?: string;
			skip_reason?: string;
			on_going_status?: number;
			on_going_start?: string;
			on_going_end?: string;
  }