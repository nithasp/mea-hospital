import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IVitalSignComparisionFilter } from "@shared/models/interfaces/filters/IVitalSignFilters";
import { IVitals } from "@shared/models/interfaces/http/IExaminationNote";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable } from "rxjs";


@Injectable()
export class ExaminationNoteHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getOpdVitalSignByDate(visitId: string, filters: IVitalSignComparisionFilter): Observable<IBaseV2<IVitals[]>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IVitals[]>>(`patient-profile/${visitId}/vital-signs`, setFilter(filters));
	}
}
