import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IHistoryLogFilter } from "@shared/models/interfaces/filters/IHistoryLogFilter";
import { HistoryLogViewModel } from "@shared/models/view/history-log.view";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class HistoryLogHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getHistoryLogList(filters: IHistoryLogFilter): Observable<IDataV2<HistoryLogViewModel>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<any>>>(`mas_general`, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
