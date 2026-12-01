import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { IIPDDoctorPatientList } from "@shared/models/interfaces/http/IIPDDoctorPatientList";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIPDPatientListFilters } from "@shared/models/interfaces/filters/IIPDPatientListFilters";
import { IIPDPatientBedTransfer } from "@shared/models/interfaces/http/IIPDPatientBedTransfer";

@Injectable()
export class IpdBedTransferHttpService {
  constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) { }

	saveBedTransfer(payload: any,id:any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`admission/transfer/${id}`, payload)
			.pipe(map(response => response.data));
	}

    getBookedBedList(filters: any = {}): Observable<IDataV2<IIPDPatientBedTransfer>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IIPDPatientBedTransfer>>>(`admission/booked-bed/list`, filters)
			.pipe(map(response => response.data));
	}

	deleteBedTransferRequest(id: number,old_bed_id:number): Observable<any> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<any>>(`admission/bed-transfer/delete/${id}/${old_bed_id}`)
			.pipe(map(response => response?.data));
	}

	releaseBedTransferRequest(id: number): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`admission/release-hold/${id}`, {})
			.pipe(map(response => response.data));
	}

	backToHold(id: number,payload:any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`admission/undo/hold/${id}`, {})
			.pipe(map(response => response.data));
	}

}
