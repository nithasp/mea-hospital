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

@Injectable()
export class OpdPharmacyHttpService {

	constructor(
    private baseGatewayHttpService: BaseGatewayHttpService) {}

  getAllPatientOrderList(filters: any): Observable<IDataV2<IPatientOrder>> {
    return this.baseGatewayHttpService
      .post<IBaseV2<IDataV2<IPatientOrder>>>(`patient-order/pharmacy`, filters)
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
        .get<IBaseV2<IPharmacyPatientOrder>>(`patient-order/pharmacy/get`, setFilter(filters))
        .pipe(map(response => response));
    }


  updatePatientOrder(orderNo: number, payload: PatientOrderPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient_order/${orderNo}`, payload)
			.pipe(map(response => response));
	}

  pharmacyOrderStatusChange(payload: {status: number , medication_ids: number[], supply_ids: number[]}): Observable<IBaseV2<string>>{
    return this.baseGatewayHttpService
    .patch<IBaseV2<string>>(`patient-order/pharmacy/change-status`, payload)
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
    return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient-order/pharmacy/cancel`, payload)
    .pipe(map(response => response));
  }

  pharmacyReturnCancel(payload: {id: number, type: string}):Observable<IBaseV2<string>> {
    return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient-order/return/cancel`, payload)
    .pipe(map(response => response));
  }


  getPharmacySlip(filters: {outlet_id: number , visit_uuid: string}):Observable<IBaseV2<IPharmacyOrderSlip>> {
    return this.baseGatewayHttpService.get<IBaseV2<IPharmacyOrderSlip>>(`patient-order/pharmacy/slip` , setFilter(filters))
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
  
  getAlergyInfoPdf(filters:any): Observable<any> {
    return this.baseGatewayHttpService
    .get<IBaseV2<any>>(`patient-print/allergy-info`,setFilter(filters))
    .pipe(map(response => response));
  }

}
