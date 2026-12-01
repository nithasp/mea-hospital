import { map, Observable, of } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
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
import { IPDPharmacyHttpService } from "../http/ipd-pharmacy-http.service";
import { IPDPharmacyPatientOrderViewModel } from "@shared/models/view/ipd.pharmacy.orderlist.view";
import { IIPDPharmacyMedProfile } from "@shared/models/interfaces/http/IIPDPharmacyMedProfile";
import { IVital } from "@shared/models/interfaces/http/IPatientVisitData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { AllergyViewModel } from "@shared/models/view/patient-health-status.view";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DiagnosisViewModel, ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { IPDPharmacyMedProfileViewModel } from "@shared/models/view/medProfile.view";
import { IVitalSign } from "@shared/models/interfaces/http/IVitalSign";
import { VitalSignViewModel } from "@shared/models/view/vital-sign.view";

@Injectable()
export class IPDPharmacyWrapperService {

  constructor(
    private httpService: IPDPharmacyHttpService,
    private autocompleteService: AutocompleteService,
  ) { }

  getAllPatientOrderList(searchFilters: any): Observable<IDataV2<IPDPharmacyPatientOrderViewModel>> {
    return this.httpService.getAllPatientOrderList(searchFilters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content.map((item: any) =>
            IPDPharmacyPatientOrderViewModel.mapFromHttpModel(item)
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

  getAllWardForAutoComplete(filters: IWardFilters): Observable<AutoCompleteOption<IWardSetupWard>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IWardSetupWard>(
			this.httpService.getWardsList(filters),
			item => AutoCompleteOption.mapData<IWardSetupWard>(item, ["id"], ["ward_name"])
		);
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

  generateNewOrder(payload:any): Observable<IBaseV2<string>>{
    return this.httpService.generateNewOrder(payload)
  }

  getMedProfile(filters: {admission_ref: string , active_items: boolean , outlet_id: number}): Observable<IPDPharmacyMedProfileViewModel[]>{
    return this.httpService.getMedProfile(filters).pipe(map(response => response.map((item: any) =>{
      return IPDPharmacyMedProfileViewModel.mapFromHttpModel(item)
    }
    )))
  }
  


  getVitalSigns(payload:any): Observable<VitalSignViewModel>{
    return this.httpService.getVitalSigns(payload)
    .pipe(map(response => VitalSignViewModel.mapFromHttpModel(response)));
  }

  getPatientAllergy(patientId: string): Observable<IPageableData<AllergyViewModel>> {
		return this.httpService.getPatientAllergy(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => AllergyViewModel.mapFormViewModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  getDiagnosis(filters: any): Observable<any> {
		return this.httpService
			.getDiagnosis(filters);
	}
  addToOrder(payload:any): Observable<IBaseV2<string>>{
    return this.httpService.addToOrder(payload)
  }
  returnMedicion(payload:any): Observable<IBaseV2<string>>{
    return this.httpService.ReturnMedication(payload)
  
  }

  handleContinueOffMode(payload: any): Observable<IBaseV2<string>> {
		return this.httpService.handleContinueOffMode(payload);
	}

  getAlergyInfoPdf(filters:any):Observable<any> {
    return this.httpService.getAlergyInfoPdf(filters);
  }
}

