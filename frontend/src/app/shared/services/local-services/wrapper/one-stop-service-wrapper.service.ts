import { Injectable } from "@angular/core";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { OneStopServiceHttpService } from "../http/one-stop-service-http.service";

@Injectable()
export class OneStopServiceWrapperService {
	constructor(private httpService: OneStopServiceHttpService, private autocompleteService: AutocompleteService) {}
}
