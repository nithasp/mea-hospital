import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";

@Injectable()
export class BulkImportService {
	constructor(private baseHttpService: BaseHttpService, private masterDataService: MasterDataService) {}

	uploadFile(url: string, data: FormData, appendTimezone?: boolean): Observable<string | null> {
		return this.masterDataService.uploadFile<string | null>(url, data, appendTimezone);
	}

	downloadTemplate(socketDomain: SocketDomainEnum): Observable<string> {
		return this.baseHttpService
			.get<IBase<string>>(`bulk-import-template/${socketDomain}`)
			.pipe(map(response => response.data));
	}
}
