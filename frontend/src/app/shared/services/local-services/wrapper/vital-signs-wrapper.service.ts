import { BehaviorSubject, EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IpdHttpService } from "@shared/services/local-services/http/ipd-http.service";
import { IIPDPatientListFilters } from "@shared/models/interfaces/filters/IIPDPatientListFilters";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { PatientAdmit } from "@shared/models/interfaces/http/IIPD";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { VitalSignsHttpService } from "../http/vital-signs-http.service";
import { VitalSignViewModel } from "@shared/models/view/vital-sign.view";
import { IVitalSign } from "@shared/models/interfaces/http/IVitalSign";

@Injectable()
export class VitalSignsWrapperService {
  public vitalSignActions$ = new BehaviorSubject<any | null>(null); //VisitViewModel

  constructor(
    private vitalHttpService: VitalSignsHttpService,
    private autocompleteService: AutocompleteService,
    private masterDataService: MasterDataService,
    private sharedWrapperService: SharedWrapperService,
    private baseGatewayHttpService: BaseGatewayHttpService
  ) { }

  getVitalSign(payload:any): Observable<VitalSignViewModel> {
    return this.vitalHttpService.getVitalSigns(payload).pipe(
      map(response => {
        return VitalSignViewModel.mapFromHttpModel(response);
      })
    );
  }

  get currentvitalSignAction(): any | null { 
    return this.vitalSignActions$.value;
  }
  

  setVitalSignAction(currentVitalData: any | null) {
    this.vitalSignActions$.next(currentVitalData);
  }

  saveVitalSigns(admissionId:number,payload: any): Observable<IDataV2<any>> {
		return this.vitalHttpService.saveAllVitalSigns(admissionId,payload).pipe(
      map(response => {
        return response as any;
      })
    );
	}

  deleteVitalSignIpd(vitalSignId:number): Observable<string>{
    return this.vitalHttpService.deleteVitalSignIpd(vitalSignId);
  }

  deleteEvent(eventId:number):Observable<string>{
    return this.vitalHttpService.deleteEvent(eventId)
  }

}
