import { EMPTY, Observable } from "rxjs";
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
import { IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IpdBedTransferHttpService } from "../http/ipd-bed-transfer-http.service";
import { IpdPatientBedTransferViewModel } from "@shared/models/view/ipd-patient-bed-transfer.view";

@Injectable()
export class IpdBedTransferWrapperService {

  constructor(
    private ipdHttpService: IpdBedTransferHttpService,
    private autocompleteService: AutocompleteService,
    private masterDataService: MasterDataService,
    private sharedWrapperService: SharedWrapperService,
    private baseGatewayHttpService: BaseGatewayHttpService
  ) { }

  toSaveBedTransfer(payload: any,id:any): Observable<IDataV2<any>> {
		return this.ipdHttpService.saveBedTransfer(payload,id).pipe(map(response => response as any));
  }

  getBedList(
    filters: any = {}
  ): Observable<IDataV2<IpdPatientBedTransferViewModel>> {
    return this.ipdHttpService.getBookedBedList(filters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content;
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    );
  }

  deleteBedTransfer(id: number,old_bed_id:number): Observable<any> {
		return this.ipdHttpService.deleteBedTransferRequest(id,old_bed_id);
	}

  releaseBedTransfer(id: number): Observable<any> {
		return this.ipdHttpService.releaseBedTransferRequest(id);
	}

  backToHold(id:number,payload:any): Observable<any> {
    return this.ipdHttpService.backToHold(id,payload)
  }

}
