import { Injectable } from "@angular/core";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable({
	providedIn: "root"
})
export class ModuleHttpService extends BaseHttpService {
	// override baseUrl = `https://api-dev-mea-hos.wisdomcloud.net/`;
	override urlSeparator = `v1/`;
}
