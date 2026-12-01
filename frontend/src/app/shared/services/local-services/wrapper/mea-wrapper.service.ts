import { Injectable } from "@angular/core";
import { MeaService } from "@shared/services/local-services/http/mea.service";

@Injectable()
export class MeaWrapperService {
	constructor(private meaService: MeaService) {
	}

	syncEmployeeDataByCitizenId(citizenId: string) {
		return this.meaService.syncEmployeeDataByCitizenId(citizenId);
	}

	getEmployeeDataByCitizenId(citizenId: string) {
		return this.meaService.getEmployeeDataByCitizenId(citizenId);
	}
}
