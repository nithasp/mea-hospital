import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";

import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { OpdCheckupHttpService } from "../http/opd-checkup-http.service";

@Injectable()
export class OpdCheckupWrapperService {
	constructor(private opdCheckupHttpService: OpdCheckupHttpService, private autocompleteService: AutocompleteService) {}
}
