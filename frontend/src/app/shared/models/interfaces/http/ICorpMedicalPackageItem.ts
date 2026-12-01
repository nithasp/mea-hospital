import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

export interface ICorpMedicalPackageItem extends IConcurrencyRequestV2 {
  item_id:string;
  package_name:string;
  description_en:string;
  package_name_th:string;
  description_th:string;
  is_custom_price: boolean  
  active_date:string;
  order_notification_status:number;
  order_notification_message:string;
  check_history_status:number;
  check_history_day:number;
  check_history_unit:IEnumV2;
  search_keyword:string[];
  no_of_item?:number;
  total_package_items?:number;
  medical_package_items:MedicalPackageItem
}
export interface MedicalPackageItem {
  created_at: string; 
  created_by: string; 
  created_by_name: string | null;
  deleted_at: string | null; 
  deleted_by: string | null;
  deleted_by_name: string | null;
  id: number; 
  lab: ILabItem[];
  medication:IMedicationsItem[];
  radiology: IRadiologyItem[]; 
  service: IServiceItem[];
  supply: ISupplyItem[];
  updated_at: string;
  updated_by: string;
}

interface ILabItem {
  lab: string;
  package_quantity: number;
  unit:number;
  price:number
}
interface IRadiologyItem{
  radiology: string;
  package_quantity: number;
  unit:number;
  price:number
}
interface IServiceItem{
  service: string;
  package_quantity: number;
  unit:number;
  price:number
}
interface ISupplyItem{
  supply: string;
  package_quantity: number;
  unit:number;
  price:number
}

interface IMedicationsItem{
  medications: string;
  package_quantity: number;
  unit:number;
  price:number
}

interface ICustomItem{
  custom: string;
  package_quantity: number;
  unit:number;
  price:number
}