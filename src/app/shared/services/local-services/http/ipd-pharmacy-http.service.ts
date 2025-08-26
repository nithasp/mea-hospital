import { Injectable } from "@angular/core";
import { IPatientOrder } from "@shared/models/interfaces/http/IPatientOrder";
import { setFilter } from "@shared/functions";
import { IDataV2, IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { IPharmacyPatientOrder } from "@shared/models/interfaces/http/IPharmacyPatientOrder";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { Observable, map, filter } from 'rxjs';
import { IPharmacyOrderSlip } from "@shared/models/interfaces/http/IPharmacyOrderSlip";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { IIPDPharmacyMedProfile } from "@shared/models/interfaces/http/IIPDPharmacyMedProfile";
import { IPDPharmacyPatientOrderViewModel } from "@shared/models/view/ipd.pharmacy.orderlist.view";
import { IDiagnosis, IExaminationNote, IVitals } from "@shared/models/interfaces/http/IExaminationNote";
import {
	IAllergy,
} from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IActionStatus, IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IVitalSign } from "@shared/models/interfaces/http/IVitalSign";

@Injectable()
export class IPDPharmacyHttpService {


	constructor(
    private baseGatewayHttpService: BaseGatewayHttpService,
    private baseHttpService: BaseHttpService  ) {}

  getAllPatientOrderList(filters: any): Observable<IDataV2<IPDPharmacyPatientOrderViewModel>> {
    return this.baseGatewayHttpService
      .post<IBaseV2<IDataV2<IPDPharmacyPatientOrderViewModel>>>(`patient-order/ipd/pharmacy`, filters)
      .pipe(map(response => response.data));
  }

  getOutletOptions(filters: any): Observable<IDataV2<IPatientOrderOutlet>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPatientOrderOutlet>>>(`patient_order/outlet`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  getPrescriptionCodeList(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionCode>>>(`prescription_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  getPatientOrder(filters: any):Observable<IBaseV2<IPharmacyPatientOrder>>{
      return this.baseGatewayHttpService
        .post<IBaseV2<IPharmacyPatientOrder>>(`patient-order/ipd/pharmacy/get/orders`, filters)
        .pipe(map(response => response));
    }


  updatePatientOrder(orderNo: number, payload: PatientOrderPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient_order/${orderNo}`, payload)
			.pipe(map(response => response));
	}

  pharmacyOrderStatusChange(payload: {status: number , medication_ids: number[], supply_ids: number[]}): Observable<IBaseV2<string>>{
    return this.baseGatewayHttpService
    .patch<IBaseV2<string>>(`patient-order/ipd/pharmacy/change-status`, payload)
    .pipe(map(response => response));
  }

  pharmacyItemReturn(payload: {id:number, type: string , return_message: string ,total_quantity: number , return_quantity: number}): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient-order/pharmacy/return`, payload)
    .pipe(map(response => response));
	}


  pharmacyPassTo(payload:any , Id:number):Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/${Id}`, payload)
    .pipe(map(response => response));
  }

  pharmacyOrderCancel(payload: {medication_ids:number[] , supply_ids:number[], cancel_reason:string}):Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient-order/ipd/pharmacy/cancel`, payload)
    .pipe(map(response => response));
  }

  pharmacyReturnCancel(payload: {id: number, type: string}):Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient-order/return/cancel`, payload)
    .pipe(map(response => response));
  }


  getPharmacySlip(filters: {outlet_id: number , visit_uuid: string}):Observable<IBaseV2<IPharmacyOrderSlip>> {
    return this.baseGatewayHttpService.get<IBaseV2<IPharmacyOrderSlip>>(`patient-order/pharmacy/slip` , setFilter(filters))
  }

  getWardsList(filters: IWardFilters): Observable<IDataV2<IWardSetupWard>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IWardSetupWard>>>(`wards/list`, filters)
			.pipe(map(response => response.data));
	}

  updateSlip(payload: {pickup_date: string , pickup_time: string} , id: number): Observable<IBaseV2<string>>{
    return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient-order/pharmacy/${id}` , payload)
  }

  getMedicationPrintSticker(filters:any):Observable<any> {
    return this.baseGatewayHttpService.get<any>(`patient-order/pharmacy/sticker` , setFilter(filters))
  }

  getSupplyPrintSticker(filters:any):Observable<any> {
    return this.baseGatewayHttpService.get<any>(`patient-order/pharmacy/sticker/supply` , setFilter(filters))
  }

  deletePrescriptionTemplate(id: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`patient_order/${id}/template_orders`);
	}
  generateNewOrder(payload: any): Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.post<IBaseV2<any>>(`patient-order/ipd/pharmacy/generate-order`, payload);
  }


  getMedProfile(filters: {admission_ref: string , active_items: boolean , outlet_id: number}): Observable<IIPDPharmacyMedProfile[]>{
    return this.baseGatewayHttpService.post<IBaseV2<IIPDPharmacyMedProfile[]>>(`patient-order/ipd/pharmacy/get/med-profile` , filters)
    .pipe(map(response => response.data))
  }


  getVitalSigns(payload: any): Observable<IVitalSign> {
    return this.baseGatewayHttpService.post<IBaseV2<IVitalSign>>(`vital-sign/ipd/getall`, payload)
    .pipe(map(response => response.data));
  }
  getPatientAllergy(patientId: string): Observable<IPageableData<IAllergy>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAllergy>>>(`patients/${patientId}/allergies`)
			.pipe(map(response => response?.data));
	}
  getDiagnosis(filters:any): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`admission-note/ipd/list?${filters.admission_number}`,setFilter(filters))
			.pipe(map(response => response.data));
	}
  addToOrder(payload: any): Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.post<IBaseV2<any>>(`patient-order/ipd/pharmacy/add-to-order`, payload);
  }
  ReturnMedication(payload:any): Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.post<IBaseV2<any>>(`patient-order/ipd/pharmacy/return`, payload);
  }

  handleContinueOffMode(payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`order_sheet/off`, payload);
	}

  getAlergyInfoPdf(filters:any): Observable<any> {
    return this.baseGatewayHttpService
    .get<IBaseV2<any>>(`patient-print/allergy-info`,setFilter(filters))
    .pipe(map(response => response));
  }
}
