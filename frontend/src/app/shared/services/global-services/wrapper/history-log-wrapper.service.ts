import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IHistoryLogFilter } from "@shared/models/interfaces/filters/IHistoryLogFilter";
import { HistoryLogViewModel } from "@shared/models/view/history-log.view";

import { HistoryLogHttpService } from "../http/history-log-http.service";

@Injectable()
export class HistoryLogWrapperService {
	constructor(private historyLogHttpService: HistoryLogHttpService) {}

	getHistoryLogList(filters: IHistoryLogFilter): Observable<IDataV2<HistoryLogViewModel>> {
		return this.historyLogHttpService.getHistoryLogList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => HistoryLogViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}
}
