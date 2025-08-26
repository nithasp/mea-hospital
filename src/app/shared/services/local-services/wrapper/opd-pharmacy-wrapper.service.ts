import { map, Observable, of } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { OpdPharmacyHttpService } from "../http/opd-pharmacy-http.service";
import { PatientOrderViewModel } from '@shared/models/view/patient-order.view';
import { IPatientOrder } from "@shared/models/interfaces/http/IPatientOrder";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import { IPharmacyPatientOrder } from "@shared/models/interfaces/http/IPharmacyPatientOrder";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { IPharmacyOrderSlip } from "@shared/models/interfaces/http/IPharmacyOrderSlip";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";

@Injectable()
export class OpdPharmacyWrapperService {

  constructor(
    private httpService: OpdPharmacyHttpService,
    private autocompleteService: AutocompleteService,
  ) { }

  getAllPatientOrderList(searchFilters: any): Observable<IDataV2<PatientOrderViewModel>> {
    return this.httpService.getAllPatientOrderList(searchFilters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content.map((item: IPatientOrder) =>
            PatientOrderViewModel.mapFromHttpModel(item)
          );
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    );
  }

  getOutletAutoCompeleteOptions(filters: any): Observable<AutoCompleteOption<IPatientOrderOutlet>[]> {
    return this.autocompleteService.getAutocompleteOptionsV2<IPatientOrderOutlet>(
      this.httpService.getOutletOptions(filters),
      item => AutoCompleteOption.mapData<IPatientOrderOutlet>(item, ["id"], ["outlet_id"])
    );
  }

  getAutoCompletePrescriptionCode(filter: any): Observable<AutoCompleteOption<ICorpCatalogPrescriptionCode>[]> {
    return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionCode>(
      this.httpService.getPrescriptionCodeList(filter),
      item => AutoCompleteOption.mapData<ICorpCatalogPrescriptionCode>(item, ["id"], ["prescription_code"])
    );
  }


  getPatientOrder(filter: any): Observable<IPharmacyPatientOrder> {
    return this.httpService.getPatientOrder(filter).pipe(
      map(response => {
        return response.data;
      })
    )
  }

  updatePatientOrder(orderNo: number, payload: PatientOrderPayload): Observable<IBaseV2<string>> {
    return this.httpService.updatePatientOrder(orderNo, payload);
  }

  pharmacyOrderStatusChange(payload: { status: number, medication_ids: number[], supply_ids: number[] }): Observable<IBaseV2<string>> {
    return this.httpService.pharmacyOrderStatusChange(payload);
  }

  pharmacyItemReturn(payload: { id: number, type: string, return_message: string, total_quantity: number, return_quantity: number }): Observable<IBaseV2<string>> {
    return this.httpService.pharmacyItemReturn(payload);
  }

  pharmacyPassTo(payload: any, Id: number): Observable<IBaseV2<string>> {
    return this.httpService.pharmacyPassTo(payload, Id);
  }

  pharmacyOrderCancel(payload: { medication_ids: number[], supply_ids: number[], cancel_reason: string }): Observable<IBaseV2<string>> {
    return this.httpService.pharmacyOrderCancel(payload);
  }

  pharmacyReturnCancel(payload: { id: number, type: string }): Observable<IBaseV2<string>> {
    return this.httpService.pharmacyReturnCancel(payload);
  }


  getPharmacySlip(payload: { outlet_id: number, visit_uuid: string }): Observable<IPharmacyOrderSlip> {
    return this.httpService.getPharmacySlip(payload).pipe(
      map(response => {
        return response.data;
      })
    )
  }

  updateSlip(payload: { pickup_date: string, pickup_time: string }, id: number): Observable<IBaseV2<string>> {
    return this.httpService.updateSlip(payload, id);
  }

  getMedicationPrintSticker(filters:any):Observable<any> {
    return this.httpService.getMedicationPrintSticker(filters)
  }

  getSupplyPrintSticker(filters:any):Observable<any> {
    return this.httpService.getSupplyPrintSticker(filters)
  }

  deletePrescriptionTemplate(id: number): Observable<IBaseV2<string>> {
		return this.httpService.deletePrescriptionTemplate(id);
	}

  getAlergyInfoPdf(filters:any):Observable<any> {
    return this.httpService.getAlergyInfoPdf(filters);
  }
  
}